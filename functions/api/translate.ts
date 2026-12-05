/**
 * POST /api/translate { text, targetLocale, slug? } → { translated }
 * Traduz via MyMemory (grátis) e guarda 30 dias em cache no Redis.
 */
import { type Env, getRedis, json, readJson } from '../_shared'

const MYMEMORY_URL = 'https://api.mymemory.translated.net/get'
const MAX_TEXT_LEN = 20000

const LANG_CODES: Record<string, string> = {
  en: 'en-GB',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  zh: 'zh-CN',
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const body = await readJson<{ text?: unknown; targetLocale?: unknown; slug?: unknown }>(request)
    const text = typeof body?.text === 'string' ? body.text : ''
    const targetLocale = typeof body?.targetLocale === 'string' ? body.targetLocale : ''
    const slug = typeof body?.slug === 'string' && /^[\p{L}\p{N}-]{1,200}$/u.test(body.slug) ? body.slug : ''

    if (!text || text.length > MAX_TEXT_LEN || !targetLocale || targetLocale === 'pt') {
      return json({ error: 'Parâmetros inválidos' }, 400)
    }
    const langCode = LANG_CODES[targetLocale]
    if (!langCode) return json({ error: 'Idioma não suportado' }, 400)

    const redis = env.UPSTASH_REDIS_REST_URL ? getRedis(env) : null
    const cacheKey = `translate:${targetLocale}:${slug || 'text'}`
    if (redis && slug) {
      const cached = await redis.get<string>(cacheKey)
      if (cached) return json({ translated: cached, cached: true })
    }

    // Blocos de 500 caracteres para respeitar o limite da API.
    const translated: string[] = []
    for (const chunk of splitText(text, 500)) {
      const url = new URL(MYMEMORY_URL)
      url.searchParams.set('q', chunk)
      url.searchParams.set('langpair', `pt-PT|${langCode}`)
      url.searchParams.set('de', 'performance.running0224@gmail.com') // aumenta limite diário

      const res = await fetch(url.toString())
      if (!res.ok) throw new Error('MyMemory API error')
      const data = (await res.json()) as { responseStatus: number; responseDetails?: string; responseData: { translatedText: string } }
      if (data.responseStatus !== 200) throw new Error(data.responseDetails || 'Translation failed')
      translated.push(data.responseData.translatedText)
    }

    const result = translated.join(' ')
    if (redis && slug) await redis.set(cacheKey, result, { ex: 60 * 60 * 24 * 30 })
    return json({ translated: result })
  } catch (err) {
    console.error('Translation error:', err)
    return json({ error: 'Erro na tradução. Tenta novamente.' }, 500)
  }
}

// Divide texto em blocos respeitando frases completas
function splitText(text: string, maxLen: number): string[] {
  if (text.length <= maxLen) return [text]

  const chunks: string[] = []
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text]
  let current = ''

  for (const sentence of sentences) {
    if ((current + sentence).length > maxLen) {
      if (current) chunks.push(current.trim())
      current = sentence
    } else {
      current += sentence
    }
  }
  if (current) chunks.push(current.trim())

  return chunks
}
