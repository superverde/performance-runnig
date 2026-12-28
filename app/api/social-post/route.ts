import { NextRequest, NextResponse } from 'next/server'
import { getMetaPageToken } from '@/lib/meta-token'
import { TwitterApi } from 'twitter-api-v2'
import { pickSocialImage } from '@/lib/images'
import { hashtagsFor } from '@/lib/hashtags'
import { redis } from '@/lib/redis'
import { getThreadsAccessToken } from '@/lib/threads-token'

// ── TIPOS ────────────────────────────────────────────────────────────────────

interface ArticlePayload {
  title: string
  excerpt: string
  slug: string
  category: string
  coverImage?: string
}

interface PostResult {
  platform: string
  success: boolean
  id?: string
  error?: string
}

const SITE_URL = 'https://www.performancerunning.pt'

// Verifica se uma credencial está realmente configurada (não é placeholder)
function isConfigured(value: string | undefined): boolean {
  return !!value && value !== 'placeholder' && value.length > 10
}

// Seleção de imagem de capa: ver lib/images.ts. Antes havia aqui 1 imagem
// fixa por categoria (repetida em todos os posts da mesma categoria, há
// meses) — agora usa uma pool de 50 imagens, escolhida de forma
// determinística pelo slug do artigo (mesmo artigo = mesma imagem em todas
// as redes, artigos diferentes da mesma categoria já não colidem).
function selectImage(slug: string, category: string): string {
  // 2026-11-23: publicações usam fotos reais do Pedro (ver lib/images.ts)
  return pickSocialImage(slug)
}

// ── CORREÇÃO PT-PT (pós-processamento determinístico, custo zero) ────────────

function fixPtPt(text: string): string {
  const replacements: [RegExp, string][] = [
    // Pronomes / tratamento
    [/\bvocê\b/gi, 'tu'],
    [/\bvocês\b/gi, 'vós'],
    [/\ba gente\b/gi, 'nós'],
    [/\bseus\b/gi, 'teus'],
    [/\bsuas\b/gi, 'tuas'],
    [/\bseu\b/gi, 'teu'],
    [/\bsua\b/gi, 'tua'],
    // Imperativo BR → PT-PT (formas mais comuns)
    [/\bNão perca\b/gi, 'Não percas'],
    [/\bNão deixe\b/gi, 'Não deixes'],
    [/\bNão perca\b/gi, 'Não percas'],
    [/\bConheça\b/gi, 'Descobre'],
    [/\bSaiba\b/gi, 'Descobre'],
    [/\bVeja\b/gi, 'Vê'],
    [/\bAproveite\b/gi, 'Aproveita'],
    [/\bAcesse\b/gi, 'Acede'],
    [/\bClique\b/gi, 'Clica'],
    [/\bLeia\b/gi, 'Lê'],
    [/\bComece\b/gi, 'Começa'],
    [/\bDescubra\b/gi, 'Descobre'],
    [/\bAcompanhe\b/gi, 'Acompanha'],
    [/\bEntenda\b/gi, 'Percebe'],
    // Vocabulário BR
    [/\blegal\b/gi, 'fixe'],
    [/\bbacana\b/gi, 'fixe'],
    [/\balavancar\b/gi, 'potenciar'],
    [/\bperformar\b/gi, 'render'],
    [/\bdiferenciado\b/gi, 'diferente'],
  ]
  let out = text
  for (const [pattern, replacement] of replacements) {
    out = out.replace(pattern, replacement)
  }
  return out
}

// ── GERAÇÃO DE CAPTIONS VIA GROQ ────────────────────────────────────────────

function buildFallbackCaptions(article: ArticlePayload): {
  x: string
  instagram: string
  facebook: string
  threads: string
} {
  const hashtags = hashtagsFor(article.category)
  const link = `${SITE_URL}/blog/${article.slug}`
  return {
    x: `${article.title}\n\n${article.excerpt.slice(0, 120)}...\n\n🔗 ${link}\n\n${hashtags.split(' ').slice(0, 3).join(' ')}`,
    instagram: `${article.title}\n\n${article.excerpt}\n\n🔗 Link na bio — performancerunning.pt\n\n${hashtags}`,
    facebook: `📖 Novo artigo no Performance Running:\n\n${article.title}\n\n${article.excerpt}\n\n👉 ${link}`,
    threads: `${article.title}\n\n${article.excerpt.slice(0, 170)}`,
  }
}

async function generateCaptions(article: ArticlePayload): Promise<{
  x: string
  instagram: string
  facebook: string
  threads: string
}> {
  const groqKey = process.env.GROQ_API_KEY
  const fallback = buildFallbackCaptions(article)
  const hashtags = hashtagsFor(article.category)
  const link = `${SITE_URL}/blog/${article.slug}`

  if (!groqKey) {
    return fallback
  }

  const prompt = `És o Growth System do Performance Running — editor-chefe, estratega de crescimento e copywriter especializado em corrida, atletismo e trail running.

O teu trabalho é criar posts para redes sociais que gerem cliques, partilhas e guardados. Nunca soar a IA genérica. Sempre em português de Portugal.

ARTIGO A PROMOVER:
TÍTULO: ${article.title}
RESUMO: ${article.excerpt}
LINK: ${link}
CATEGORIA: ${article.category}

HASHTAGS (usar EXATAMENTE estas 4 — nunca inventar mais, nunca juntar outras):
${hashtags}

REGRAS ABSOLUTAS:
1. Primeiro gancho tem de prender imediatamente — sem introduções mortas
2. Conteúdo útil antes do clique, mas que desperte curiosidade para ler mais
3. Tom: credível, direto, prático — como alguém que percebe muito de corrida e respeita a ciência
4. NUNCA: português do Brasil, IA genérica, influencer vazio, jargão científico sem aplicação
5. Cada plataforma tem texto diferente e nativo
6. Hashtags NÃO aumentam alcance no Instagram (só categorizam o conteúdo) — o que gera alcance é a legenda escrita com palavras-chave reais ("treino de corrida", "meia maratona", "VO2max") na frase, não uma lista de tags. Nunca usar mais do que as 4 hashtags dadas acima.
7. PORTUGUÊS DE PORTUGAL — REGRA ABSOLUTA. Nunca usar português do Brasil. Substitui SEMPRE:
   PRONOMES/TRATAMENTO:
   ❌ "você" → ✅ "tu"
   ❌ "seus corredores" → ✅ "os teus treinos"
   ❌ "seu desempenho" → ✅ "o teu desempenho"
   ❌ "a gente" → ✅ "nós"
   VERBOS (imperativo PT-PT):
   ❌ "Não perca" → ✅ "Não percas"
   ❌ "Não deixe" → ✅ "Não deixes"
   ❌ "Conheça" → ✅ "Conhece" ou "Descobre"
   ❌ "Saiba" → ✅ "Sabe" ou "Descobre"
   ❌ "Veja" → ✅ "Vê" ou "Descobre"
   ❌ "Aproveite" → ✅ "Aproveita"
   VOCABULÁRIO:
   ❌ "legal", "bacana", "incrível" (BR) → ✅ "fixe", "bom", "óptimo"
   ❌ "treino massa" → ✅ "treino excelente"
   ❌ "diferenciado" → ✅ "diferente", "único"
   ❌ "impactante" → ✅ "forte", "marcante"
   ❌ "alavancar" → ✅ "melhorar", "potenciar"
   ❌ "performar" → ✅ "ter um bom desempenho", "render"

ÂNGULOS POSSÍVEIS (escolhe o mais forte para o tema):
- Erro que está a travar a evolução
- Sinal de alerta / overtraining / pacing errado
- "Treinas mais mas não melhoras"
- Mito vs evidência — o que a ciência realmente diz
- Checklist guardável
- Contrarian — "mais treino nem sempre é melhor"

Gera 4 posts DIFERENTES. Responde APENAS em JSON válido:
{
  "x": "post X/Twitter — máx 270 chars, hook forte, 1 facto surpreendente ou estatística, link, 3-4 hashtags",
  "instagram": "post Instagram — hook na 1ª linha, 3-5 frases de valor com palavras-chave do tema escritas no texto (não só nas hashtags), emoji moderado, CTA 'link na bio', as 4 hashtags dadas no fim numa linha separada",
  "facebook": "post Facebook — hook forte, 2-4 parágrafos com valor real, link completo no final, as 4 hashtags dadas no fim",
  "threads": "post Threads — tom casual e direto, insight surpreendente, máx 200 chars, sem URL nem 'link na bio' (o link do artigo é acrescentado automaticamente no fim)"
}`

  // MIN_LEN + pick(): nunca deixar passar uma legenda vazia/curta demais
  // para publicação — se a IA falhar a gerar um campo específico (acontece
  // de vez em quando com llama-3.1-8b-instant), usa o texto de reserva desse
  // campo em vez de publicar uma legenda vazia (bug real: post do Instagram
  // publicado sem legenda nenhuma em 2026-08, ver memória do projeto).
  const MIN_LEN = 20
  const pick = (value: unknown, fallbackText: string): string => {
    const cleaned = fixPtPt(typeof value === 'string' ? value : '')
    return cleaned.trim().length >= MIN_LEN ? cleaned : fallbackText
  }

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.75,
        max_tokens: 1600,
        response_format: { type: 'json_object' },
      }),
    })

    const data = await res.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) throw new Error('Groq não respondeu')

    const parsed = JSON.parse(content)
    // Garantir PT-PT independentemente do que a IA gerar.
    return {
      x: pick(parsed.x, fallback.x),
      instagram: pick(parsed.instagram, fallback.instagram),
      facebook: pick(parsed.facebook, fallback.facebook),
      threads: pick(parsed.threads, fallback.threads),
    }
  } catch (err) {
    // Groq indisponível, JSON inválido/truncado, etc. — nunca falhar a
    // publicação toda por causa disto, usa o texto de reserva determinístico.
    console.error('[social-post] Groq falhou, a usar fallback determinístico:', err)
    return fallback
  }
}

// ── X (TWITTER) — via twitter-api-v2 ─────────────────────────────────────────

async function postToX(text: string): Promise<PostResult> {
  const apiKey = process.env.X_API_KEY
  const apiSecret = process.env.X_API_SECRET
  const accessToken = process.env.X_ACCESS_TOKEN
  const accessTokenSecret = process.env.X_ACCESS_TOKEN_SECRET

  if (!apiKey || !apiSecret || !accessToken || !accessTokenSecret) {
    return { platform: 'X', success: false, error: 'Chaves X não configuradas' }
  }

  try {
    const client = new TwitterApi({
      appKey: apiKey,
      appSecret: apiSecret,
      accessToken: accessToken,
      accessSecret: accessTokenSecret,
    })

    const tweet = await client.v2.tweet(text)
    return { platform: 'X', success: true, id: tweet.data.id }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : JSON.stringify(err)
    console.error('[social-post] X erro:', msg)
    return { platform: 'X', success: false, error: msg }
  }
}

// ── FACEBOOK PAGE ─────────────────────────────────────────────────────────────

// A Graph API do Facebook por vezes devolve erro (ex: "Please reduce the
// amount of data you're asking for, then retry your request") mesmo depois
// de já ter criado o post do lado deles — falso negativo conhecido sob
// rate-limit/carga. Antes de declarar falha, confirma-se via GET ao feed da
// página se um post com a mesma mensagem apareceu nos últimos minutos.
async function verifyFacebookPost(pageId: string, pageToken: string, expectedMessage: string): Promise<string | null> {
  try {
    const url = `https://graph.facebook.com/v19.0/${pageId}/feed?fields=id,message,created_time&limit=5&access_token=${encodeURIComponent(pageToken)}`
    const res = await fetch(url)
    const data = await res.json()
    if (!res.ok || data.error || !Array.isArray(data.data)) return null

    const now = Date.now()
    for (const post of data.data) {
      const created = new Date(post.created_time).getTime()
      const isRecent = now - created < 5 * 60 * 1000 // 5 minutos
      if (isRecent && typeof post.message === 'string' && post.message.trim() === expectedMessage.trim()) {
        return post.id
      }
    }
    return null
  } catch {
    return null
  }
}

// Verificação PRÉVIA de duplicado — acrescentada em 2026-09-21 depois de
// Pedro encontrar publicações idênticas na página, a poucos segundos umas das
// outras. Até aqui havia duas rotas independentes a escrever no feed da
// página (esta, chamada pelo cron daily-social, e a cópia do código dentro de
// evening-social) e NENHUMA verificava, antes de publicar, se aquele artigo
// já lá estava. Bastava o cron disparar duas vezes (rede de segurança da
// Vercel, retry, ou os dois crons a escolherem o mesmo artigo do dia) para
// sair o mesmo post duas vezes. O guard que existia só corria DEPOIS de um
// erro, o que não cobre o caso em que as duas chamadas correm bem.
//
// Compara pelo link do artigo, que vai sempre dentro da mensagem e é único
// por artigo — mais fiável do que comparar o texto todo, que pode ter
// pequenas variações.
async function jaPublicadoRecentemente(
  pageId: string,
  pageToken: string,
  marcador: string,
  horas = 20
): Promise<string | null> {
  try {
    const url = `https://graph.facebook.com/v19.0/${pageId}/feed?fields=id,message,created_time&limit=25&access_token=${encodeURIComponent(pageToken)}`
    const res = await fetch(url)
    const data = await res.json()
    if (!res.ok || data.error || !Array.isArray(data.data)) return null

    const limite = Date.now() - horas * 60 * 60 * 1000
    for (const post of data.data) {
      const criado = new Date(post.created_time).getTime()
      if (criado < limite) continue
      if (typeof post.message === 'string' && post.message.includes(marcador)) return post.id
    }
    return null
  } catch {
    // Em caso de falha da verificação preferimos NÃO publicar às cegas? Não:
    // devolver null deixa seguir a publicação normal, porque falhar a
    // verificação não deve impedir a publicação do dia. O risco de duplicado
    // fica coberto pelo guard pós-erro que já existia.
    return null
  }
}

// Publica o link como PRIMEIRO COMENTÁRIO da publicação. Ver o comentário
// longo em postToFacebook para o porquê de o link não ir no corpo do post.
async function comentarComLink(postId: string, pageToken: string, link: string): Promise<void> {
  try {
    const res = await fetch(`https://graph.facebook.com/v19.0/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: `Artigo completo: ${link}`, access_token: pageToken }),
    })
    const data = await res.json()
    if (!res.ok || data.error) {
      console.warn(`[social] Não foi possível comentar o link no post ${postId}: ${data.error?.message || res.status}`)
    }
  } catch (err) {
    console.warn(`[social] Falha ao comentar o link no post ${postId}:`, err)
  }
}

// Tira o link do corpo da mensagem — tanto o caption gerado pela Groq como o
// de recurso o incluem no fim, e o objetivo agora é ele ir só no comentário.
function semLinkNoCorpo(message: string, link: string): string {
  return message
    .replace(new RegExp(`\\s*👉?\\s*${link.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*`, 'g'), '\n')
    .replace(/https?:\/\/(www\.)?performancerunning\.pt\S*/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

async function postToFacebook(
  message: string,
  link: string,
  imageUrl: string,
  titulo: string
): Promise<PostResult> {
  const pageToken = await getMetaPageToken()
  const pageId = process.env.META_PAGE_ID

  if (!pageToken || !pageId) {
    return { platform: 'Facebook', success: false, error: 'Credenciais Meta não configuradas' }
  }

  try {
    // Não voltar a publicar o mesmo artigo no mesmo dia. Compara pelo título,
    // porque o link deixou de ir no corpo da mensagem (ver abaixo).
    const duplicado = await jaPublicadoRecentemente(pageId, pageToken, titulo)
    if (duplicado) {
      console.warn(`[social-post] Facebook: artigo já publicado hoje (post ${duplicado}) — publicação ignorada para não duplicar`)
      return { platform: 'Facebook', success: true, id: duplicado }
    }

    // FOTO + LINK NO PRIMEIRO COMENTÁRIO, em vez de publicação com link.
    //
    // Porquê (decidido em 2026-09-21): o Facebook reduz fortemente o alcance
    // de publicações que levam links externos no corpo (≈0,06% de engagement
    // contra ≈0,24% nas de imagem) e limita páginas sem Meta Verified a duas
    // publicações orgânicas com link por mês — o que significa que esta
    // página, a publicar 3 posts com link por dia, estava provavelmente a
    // gastar a quota nos primeiros dois dias do mês e a sair com alcance
    // quase nulo em todos os restantes. A orientação atual do próprio
    // Facebook é pôr o link no primeiro comentário, que é a estratégia que
    // já usamos nos grupos (ver app/grupos/page.tsx).
    //
    // O endpoint /photos devolve `post_id` (o id da publicação no feed),
    // diferente de `id` (o id da foto) — é o `post_id` que serve para
    // comentar.
    const mensagemSemLink = semLinkNoCorpo(message, link)
    const res = await fetch(`https://graph.facebook.com/v19.0/${pageId}/photos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: imageUrl, caption: mensagemSemLink, access_token: pageToken }),
    })

    const data = await res.json()
    if (!res.ok || data.error) {
      const errMsg = data.error?.message || 'Erro Facebook'

      // Confirma se o post foi mesmo criado apesar do erro na resposta,
      // antes de o marcar como falha (evita falsos negativos no log e
      // evita reenviar/duplicar se houver retry a montante).
      await new Promise(r => setTimeout(r, 1500))
      const verifiedId = await verifyFacebookPost(pageId, pageToken, semLinkNoCorpo(message, link))
      if (verifiedId) {
        console.warn(`[social-post] Facebook: resposta de erro ("${errMsg}") mas post confirmado criado (id ${verifiedId}) — tratado como sucesso`)
        return { platform: 'Facebook', success: true, id: verifiedId }
      }

      return { platform: 'Facebook', success: false, error: errMsg }
    }

    const postId = data.post_id || data.id
    await comentarComLink(postId, pageToken, link)
    return { platform: 'Facebook', success: true, id: postId }
  } catch (err) {
    return { platform: 'Facebook', success: false, error: String(err) }
  }
}

// ── INSTAGRAM (via Meta Graph API) ───────────────────────────────────────────

async function postToInstagram(caption: string, imageUrl: string): Promise<PostResult> {
  const pageToken = await getMetaPageToken()
  const igAccountId = process.env.META_IG_ACCOUNT_ID

  if (!isConfigured(pageToken) || !isConfigured(igAccountId)) {
    return { platform: 'Instagram', success: false, error: 'Credenciais Instagram não configuradas (placeholder)' }
  }

  try {
    // Passo 1: criar container de media
    const containerRes = await fetch(`https://graph.facebook.com/v19.0/${igAccountId}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_url: imageUrl,
        caption,
        access_token: pageToken,
      }),
    })
    const containerData = await containerRes.json()
    if (!containerRes.ok || containerData.error || !containerData.id) {
      return { platform: 'Instagram', success: false, error: containerData.error?.message || 'Erro criar container' }
    }

    // Aguarda 2s para o container ficar pronto
    await new Promise(r => setTimeout(r, 2000))

    // Passo 2: publicar o container
    const publishRes = await fetch(`https://graph.facebook.com/v19.0/${igAccountId}/media_publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: containerData.id,
        access_token: pageToken,
      }),
    })
    const publishData = await publishRes.json()
    if (!publishRes.ok || publishData.error) {
      return { platform: 'Instagram', success: false, error: publishData.error?.message || 'Erro publicar Instagram' }
    }

    return { platform: 'Instagram', success: true, id: publishData.id }
  } catch (err) {
    return { platform: 'Instagram', success: false, error: String(err) }
  }
}

// ── THREADS ───────────────────────────────────────────────────────────────────

// Threads volta a levar o link do artigo (decidido em 2026-11-06, a pedido do
// Pedro): o URL vai no fim do texto e também como link_attachment, para o
// Threads mostrar o cartão de pré-visualização clicável. Antes (desde
// 2026-08-31, commit 7096cc3) terminava com "Link na bio".
function threadsComLink(text: string, link: string): string {
  const limpo = text
    .replace(/🔗?\s*link na bio\.?/gi, '')
    .replace(/https?:\/\/(www\.)?performancerunning\.pt\S*/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  // Limite do Threads: 500 caracteres no total.
  const max = 500 - link.length - 5
  const corpo = limpo.length > max ? limpo.slice(0, max - 1).trimEnd() + '…' : limpo
  return `${corpo}\n\n🔗 ${link}`
}

async function postToThreads(text: string, link: string): Promise<PostResult> {
  // O token vem do Redis (renovado automaticamente pelo cron threads-refresh) e
  // so cai para a variavel de ambiente se ainda nao houver nada gravado.
  // Ver lib/threads-token.ts para o porque.
  const accessToken = await getThreadsAccessToken()
  const userId = process.env.THREADS_USER_ID

  if (!isConfigured(accessToken) || !isConfigured(userId)) {
    return { platform: 'Threads', success: false, error: 'Credenciais Threads não configuradas (placeholder)' }
  }

  try {
    // Passo 1: criar container
    const containerRes = await fetch(`https://graph.threads.net/v1.0/${userId}/threads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        media_type: 'TEXT',
        text: threadsComLink(text, link),
        link_attachment: link,
        topic_tag: 'Running Threads',
        access_token: accessToken,
      }),
    })
    const containerData = await containerRes.json()
    if (!containerRes.ok || containerData.error || !containerData.id) {
      return { platform: 'Threads', success: false, error: containerData.error?.message || 'Erro criar container Threads' }
    }

    await new Promise(r => setTimeout(r, 1000))

    // Passo 2: publicar
    const publishRes = await fetch(`https://graph.threads.net/v1.0/${userId}/threads_publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: containerData.id,
        access_token: accessToken,
      }),
    })
    const publishData = await publishRes.json()
    if (!publishRes.ok || publishData.error) {
      return { platform: 'Threads', success: false, error: publishData.error?.message || 'Erro publicar Threads' }
    }

    return { platform: 'Threads', success: true, id: publishData.id }
  } catch (err) {
    return { platform: 'Threads', success: false, error: String(err) }
  }
}

// ── REGISTO DURADOURO DE RESULTADOS (Redis) ──────────────────────────────────
//
// Os logs da Vercel (plano Hobby) só guardam a última 1 hora — insuficiente
// para diagnosticar falhas intermitentes (ex: Facebook a falhar silenciosamente
// enquanto Instagram continua a funcionar, só detetado dias depois). Isto
// grava cada resultado (sucesso ou erro) numa lista Redis por dia, com TTL de
// 30 dias, para ficar consultável via /api/social-log muito depois de a janela
// de logs da Vercel expirar. Nunca deve bloquear nem falhar a publicação em si.
async function logSocialResults(article: { title: string; slug: string }, results: PostResult[]) {
  try {
    const today = new Date().toISOString().slice(0, 10)
    const key = `social-log:${today}`
    const timestamp = new Date().toISOString()
    for (const r of results) {
      await redis.rpush(key, JSON.stringify({
        timestamp,
        article: { title: article.title, slug: article.slug },
        platform: r.platform,
        success: r.success,
        error: r.error ?? null,
      }))
    }
    await redis.expire(key, 60 * 60 * 24 * 30) // 30 dias
  } catch (err) {
    // Falha a gravar o log não pode impedir a resposta normal do endpoint
    console.error('[social-post] Erro ao gravar social-log no Redis:', err)
  }
}

// ── HANDLER PRINCIPAL ─────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  // Verifica chave de segurança interna
  const auth = req.headers.get('x-internal-key')
  if (auth !== process.env.INTERNAL_API_KEY) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { title, excerpt, slug, category, coverImage, platforms } = body as ArticlePayload & {
      platforms?: string[]
    }
    const article: ArticlePayload = { title, excerpt, slug, category, coverImage }

    if (!title || !slug) {
      return NextResponse.json({ error: 'title e slug são obrigatórios' }, { status: 400 })
    }

    const articleUrl = `${SITE_URL}/blog/${slug}`
    // 2026-11-23: todas as publicações usam fotos reais do Pedro, mesmo que o
    // artigo tenha coverImage própria (essa continua a ser usada no site).
    const image = selectImage(slug, category)

    // Gera captions para todas as plataformas (barato manter mesmo quando só
    // publicamos numa, uma única chamada Groq já devolve as 4)
    const captions = await generateCaptions(article)

    // `platforms`, quando indicado (pelos crons escalonados por hora — ver
    // vercel.json), restringe a publicação a essa plataforma só. Sem o
    // parâmetro, mantém o comportamento antigo: publica em todas — usado por
    // qualquer chamador que não passe `platforms`.
    const wants = (name: string) => !platforms || platforms.includes(name)

    const jobs: Promise<PostResult>[] = []
    if (wants('x')) jobs.push(postToX(captions.x))
    if (wants('facebook')) jobs.push(postToFacebook(captions.facebook, articleUrl, image, title))
    if (wants('instagram')) jobs.push(postToInstagram(captions.instagram, image))
    if (wants('threads')) jobs.push(postToThreads(captions.threads, articleUrl))

    // Publica em paralelo só as plataformas pedidas nesta chamada
    const results = await Promise.allSettled(jobs)

    const postResults: PostResult[] = results.map(r =>
      r.status === 'fulfilled' ? r.value : { platform: 'unknown', success: false, error: String(r.reason) }
    )

    const success = postResults.filter(r => r.success)
    const failed = postResults.filter(r => !r.success)

    console.log(`[social-post] ${title} — ${success.length} sucesso, ${failed.length} erro`)
    failed.forEach(f => console.error(`[social-post] ${f.platform}: ${f.error}`))

    await logSocialResults({ title, slug }, postResults)

    return NextResponse.json({
      article: { title, slug },
      results: postResults,
      summary: { success: success.length, failed: failed.length },
    })
  } catch (err) {
    console.error('[social-post] Erro:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
