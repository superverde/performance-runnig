/**
 * GET /api/track-click?product=<nome>&url=<destino> → conta o clique (se não
 * for um bot) e redireciona 302 para o link de afiliado.
 */
import { type Env, getRedis } from '../_shared'

// Assinaturas de User-Agent de bots/crawlers/scanners conhecidos. NÃO bloqueia
// o redirect (para não partir previews em Slack/WhatsApp/etc.) — só evita que o
// clique seja contado, para os números refletirem visitantes humanos.
const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|discordbot|linkedinbot|pinterest(?:bot)?|curl|wget|python-requests|scrapy|headlesschrome|phantomjs|node-fetch|ahrefs|semrush|mj12|dotbot|petalbot|bytespider|gptbot|ccbot|claudebot|applebot|seznambot|duckduckbot|baiduspider|yandex/i

export const onRequestGet: PagesFunction<Env> = async ({ request, env, waitUntil }) => {
  const reqUrl = new URL(request.url)
  const product = (reqUrl.searchParams.get('product') || 'unknown').slice(0, 120)
  const target = reqUrl.searchParams.get('url') || '/'
  const userAgent = request.headers.get('user-agent')

  // Só http(s) ou caminhos do próprio site: recusa javascript:, data:, etc.
  let destino: URL
  try {
    destino = new URL(target, reqUrl.origin)
  } catch {
    return Response.redirect(reqUrl.origin, 302)
  }
  if (destino.protocol !== 'https:' && destino.protocol !== 'http:') {
    return Response.redirect(reqUrl.origin, 302)
  }

  if (!userAgent || !BOT_UA_PATTERN.test(userAgent)) {
    const today = new Date().toISOString().slice(0, 10)
    const redis = getRedis(env)
    // Em segundo plano: o visitante não espera pelo Redis para ser redirecionado.
    waitUntil(
      Promise.all([redis.hincrby(`clicks:${today}`, product, 1), redis.hincrby('clicks:total', product, 1)]).catch(() => {}),
    )
  }

  return Response.redirect(destino.toString(), 302)
}
