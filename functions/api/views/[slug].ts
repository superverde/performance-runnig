/**
 * GET  /api/views/<slug> → { views }
 * POST /api/views/<slug> → incrementa e devolve { views }
 */
import { type Env, getRedis, json } from '../../_shared'

// Slugs reais são minúsculas/dígitos/hífens; recusar o resto evita que alguém
// crie chaves arbitrárias no Redis.
const SLUG_OK = /^[\p{L}\p{N}-]{1,200}$/u

function slugOf(params: Record<string, string | string[]>): string | null {
  const raw = Array.isArray(params.slug) ? params.slug[0] : params.slug
  return raw && SLUG_OK.test(raw) ? raw : null
}

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const slug = slugOf(params)
  if (!slug) return json({ error: 'Slug inválido' }, 400)
  const views = (await getRedis(env).get<number>(`views:${slug}`)) ?? 0
  return json({ views })
}

export const onRequestPost: PagesFunction<Env> = async ({ params, env }) => {
  const slug = slugOf(params)
  if (!slug) return json({ error: 'Slug inválido' }, 400)
  const views = await getRedis(env).incr(`views:${slug}`)
  return json({ views })
}
