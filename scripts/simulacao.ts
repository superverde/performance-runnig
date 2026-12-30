/**
 * Ensaio das tarefas automáticas sem consequências (run-route.ts --simular).
 *
 * Substitui TODAS as chaves por valores falsos, guarda os dados em memória e
 * responde no lugar da Meta, Threads, Pinterest, X, Resend, Groq e GitHub.
 * Qualquer pedido para fora que não esteja aqui previsto falha: assim é
 * impossível um ensaio publicar, enviar um email ou mexer nos dados reais.
 */
import { existsSync } from 'node:fs'
import http from 'node:http'
import https from 'node:https'
import path from 'node:path'

const CHAVES = [
  'CRON_SECRET', 'INTERNAL_API_KEY', 'ADMIN_SECRET', 'GROQ_API_KEY', 'RESEND_API_KEY', 'GH_ACTIONS_PAT',
  'META_APP_ID', 'META_APP_SECRET', 'META_PAGE_ID', 'META_PAGE_ACCESS_TOKEN', 'META_IG_ACCOUNT_ID',
  'THREADS_APP_ID', 'THREADS_APP_SECRET', 'THREADS_USER_ID', 'THREADS_ACCESS_TOKEN',
  'PINTEREST_APP_ID', 'PINTEREST_APP_SECRET', 'PINTEREST_ACCESS_TOKEN', 'PINTEREST_REFRESH_TOKEN', 'PINTEREST_BOARD_ID',
  'CLOUDFLARE_ANALYTICS_TOKEN', 'CLOUDFLARE_ACCOUNT_ID', 'UPSTASH_REDIS_REST_TOKEN',
]
const REDIS = 'https://redis.simulacao'
const SITE = /^https:\/\/(www\.)?performancerunning\.pt$/

interface Envio { destino: string; texto?: string; imagens: string[] }

export async function ativarSimulacao() {
  for (const c of CHAVES) process.env[c] = `simulacao-${c.toLowerCase()}`
  process.env.UPSTASH_REDIS_REST_URL = REDIS
  // Tal como a sério: sem chaves da Vercel nem do X.
  for (const c of ['VERCEL_ANALYTICS_TOKEN', 'VERCEL_PROJECT_ID', 'VERCEL_TEAM_ID', 'X_API_KEY', 'X_API_SECRET', 'X_ACCESS_TOKEN', 'X_ACCESS_TOKEN_SECRET']) delete process.env[c]

  const publicacoes: Envio[] = []
  const problemas: string[] = []
  const redis = criarRedis()
  let n = 0

  const registar = (destino: string, corpo: Record<string, unknown>) => {
    const imagens = Array.from(JSON.stringify(corpo).matchAll(/https:\/\/www\.performancerunning\.pt\/[^"\\]+\.(?:jpe?g|png|webp)/g), (m) => m[0])
    for (const url of imagens) {
      const ficheiro = path.join('public', decodeURIComponent(new URL(url).pathname))
      if (!existsSync(ficheiro)) problemas.push(`imagem que não existe no site: ${url}`)
    }
    const texto = [corpo.message, corpo.caption, corpo.text, corpo.description, corpo.subject].find((t) => typeof t === 'string') as string | undefined
    publicacoes.push({ destino, texto, imagens })
  }

  const real = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const pedido = new Request(input as RequestInfo, init)
    const url = new URL(pedido.url)
    const metodo = pedido.method
    const responder = (dados: unknown, status = 200) => Response.json(dados, { status })
    if (url.origin === REDIS) {
      const corpo = await pedido.json()
      // Tal como o Upstash: textos em base64 quando o cliente o pede.
      const base64 = pedido.headers.get('upstash-encoding') === 'base64'
      const codificar = (v: unknown): unknown =>
        Array.isArray(v) ? v.map(codificar) : base64 && typeof v === 'string' && v !== 'OK' ? Buffer.from(v).toString('base64') : v
      const correr = (c: unknown[]) => ({ result: codificar(redis(c)) })
      return responder(url.pathname === '/' ? correr(corpo) : corpo.map(correr))
    }
    // Só leituras sem chave: fontes das imagens e fotografias do próprio site.
    if (metodo === 'GET' && (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || (SITE.test(url.origin) && !url.pathname.startsWith('/api/')))) {
      return real(input, init)
    }
    const bruto = metodo === 'GET' ? '' : await pedido.text()
    let corpo: Record<string, unknown> = {}
    try { corpo = JSON.parse(bruto || '{}') } catch { corpo = Object.fromEntries(new URLSearchParams(bruto)) }

    switch (url.hostname) {
      case 'graph.facebook.com':
      case 'graph.threads.net': {
        if (metodo === 'GET') {
          if (url.pathname.endsWith('/debug_token')) return responder({ data: { type: 'PAGE', is_valid: true, expires_at: 0, scopes: ['pages_manage_posts'] } })
          return responder({ id: 'sim', status_code: 'FINISHED', status: 'FINISHED', access_token: 'simulacao-chave-nova', expires_in: 5_184_000 })
        }
        registar(`${url.hostname}${url.pathname}`, corpo)
        return responder({ id: `sim_${++n}`, post_id: `sim_${n}` })
      }
      case 'api.pinterest.com':
        if (url.pathname.endsWith('/oauth/token')) return responder({ access_token: 'simulacao-pin', refresh_token: 'simulacao-pin-r', expires_in: 1800 })
        registar(`${url.hostname}${url.pathname}`, corpo)
        return responder({ id: `sim_${++n}` }, 201)
      case 'api.resend.com':
        registar(`${url.hostname}${url.pathname}`, corpo)
        return responder({ id: `sim_${++n}` })
      case 'api.groq.com': {
        const t = 'Texto de ensaio com tamanho suficiente para passar nas verificações do site, sem nenhum dado inventado.'
        return responder({ choices: [{ message: { content: JSON.stringify({ facebook: t, instagram: t, threads: t, x: t }) } }] })
      }
      case 'api.cloudflare.com':
        return responder({ data: { viewer: { accounts: [{ total: [{ count: 412, sum: { visits: 231 } }], paginas: [{ count: 57, dimensions: { requestPath: '/' } }] }] } } })
      case 'api.github.com':
        registar(`${url.hostname}${url.pathname}`, corpo)
        return new Response(null, { status: 204 })
    }
    problemas.push(`pedido não previsto: ${metodo} ${url.origin}${url.pathname}`)
    throw new Error(`[simulacao] pedido bloqueado: ${url.hostname}`)
  }) as typeof fetch

  // A biblioteca do X usa o módulo https. O pedido vai para um servidor local.
  const servidor = http.createServer((req, res) => {
    let corpo = ''
    req.on('data', (d) => (corpo += d)).on('end', () => {
      let dados = {}
      try { dados = JSON.parse(corpo || '{}') } catch { /* corpo que não é JSON */ }
      registar(`${req.headers['x-destino']}${req.url}`, dados)
      res.writeHead(201, { 'Content-Type': 'application/json' }).end(JSON.stringify({ data: { id: `sim_${++n}`, text: 'ensaio' } }))
    })
  })
  await new Promise<void>((r) => servidor.listen(0, '127.0.0.1', r))
  const falso = (alvo: string | URL | https.RequestOptions, opcoes?: unknown, volta?: unknown) => {
    const o: https.RequestOptions = typeof alvo === 'string' || alvo instanceof URL
      ? { ...(typeof opcoes === 'object' ? (opcoes as object) : {}), hostname: new URL(alvo).hostname, path: new URL(alvo).pathname + new URL(alvo).search }
      : alvo
    const cb = [opcoes, volta].find((f) => typeof f === 'function') as ((r: http.IncomingMessage) => void) | undefined
    const { port } = servidor.address() as { port: number }
    return http.request(
      { method: o.method, path: o.path, headers: { ...(o.headers as http.OutgoingHttpHeaders), 'x-destino': String(o.hostname ?? o.host) }, host: '127.0.0.1', port },
      cb,
    )
  }
  Object.assign(https, { request: falso, get: falso })

  return { resumo: () => ({ publicacoes, problemas }) }
}

/** Os comandos do Redis que as rotas usam, em memória, com alguns dados de exemplo. */
function criarRedis() {
  const ontem = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)
  const dados = new Map<string, unknown>([
    ['newsletter:subscribers', ['leitor@example.com']],
    [`clicks:${ontem}`, { 'sapatilha-de-ensaio': '3' }],
    ['clicks:total', { 'sapatilha-de-ensaio': '42' }],
    [`social-log:${ontem}`, [JSON.stringify({ platform: 'Facebook', success: true, article: { title: 'Ensaio' } })]],
  ])
  const lista = (k: string) => (dados.get(k) as string[] | undefined) ?? []
  return ([nome, chave, ...a]: unknown[]): unknown => {
    const k = String(chave)
    switch (String(nome).toLowerCase()) {
      case 'get': return dados.get(k) ?? null
      case 'mget': return [k, ...a].map((x) => dados.get(String(x)) ?? null)
      case 'set':
        if (a.some((x) => String(x).toLowerCase() === 'nx') && dados.has(k)) return null
        dados.set(k, a[0])
        return 'OK'
      case 'exists': return dados.has(k) ? 1 : 0
      case 'del': return [k, ...a].filter((x) => dados.delete(String(x))).length
      case 'expire': return 1
      case 'rpush': dados.set(k, [...lista(k), ...a.map(String)]); return lista(k).length
      case 'lpush': dados.set(k, [...a.map(String), ...lista(k)]); return lista(k).length
      case 'lrange': return lista(k)
      case 'scard': return lista(k).length
      case 'smembers': return lista(k)
      case 'hgetall': return Object.entries((dados.get(k) as Record<string, string> | undefined) ?? {}).flat()
      default: throw new Error(`[simulacao] comando Redis não previsto: ${String(nome)}`)
    }
  }
}
