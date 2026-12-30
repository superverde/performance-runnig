/**
 * Corre uma rota da API (app/api/.../route.ts) fora da Vercel, em Node puro.
 *
 * Porquê: no plano gratuito da Vercel as tarefas agendadas (vercel.json →
 * crons) gastavam a quota de CPU e a conta foi pausada (dez/2026). O GitHub
 * Actions é gratuito para repositórios públicos, por isso as mesmas rotas
 * passam a correr lá, sem mudar a lógica de cada uma.
 *
 * Uso:
 *   npx tsx scripts/run-route.ts "/api/cron/daily-social?platform=facebook"
 *   npx tsx scripts/run-route.ts POST /api/social-post '{"slug":"..."}'
 *
 * O que faz:
 *  1. Importa o route.ts correspondente ao caminho e chama GET/POST com um
 *     NextRequest que já leva o header `Authorization: Bearer $CRON_SECRET`
 *     (o mesmo que a Vercel enviava).
 *  2. Interceta o `fetch` global: pedidos que as rotas fazem ao próprio site
 *     (ex. daily-social → /api/social-post) são resolvidos localmente, sem
 *     passar pela internet nem pelo alojamento. Tudo o resto (Meta, Groq,
 *     Upstash, Pinterest…) segue normalmente.
 *
 * Opção `--out <ficheiro>`: grava só o corpo da resposta nesse ficheiro (usado
 * no build estático para gerar JSON de rotas como /api/grupos-posts).
 *
 * Opção `--simular`: ensaio sem consequências. Usa um Redis em memória e
 * respostas de faz de conta das redes, do email e da IA (scripts/simulacao.ts).
 *
 * As rotas .tsx (imagens) precisam de `--tsconfig scripts/tsconfig.json`.
 *
 * Termina com código 1 se a rota devolver HTTP >= 400, para o GitHub marcar
 * a execução como falhada e enviar email.
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { NextRequest } from 'next/server'
import { ativarSimulacao } from './simulacao'

const SITE_HOSTS = new Set(['www.performancerunning.pt', 'performancerunning.pt'])
const BASE_URL = 'https://www.performancerunning.pt'
const APP_DIR = path.resolve(process.cwd(), 'app')

type Handler = (req: NextRequest, ctx: { params: Record<string, string> }) => Promise<Response> | Response

/** Encontra o route.ts para um pathname, suportando segmentos dinâmicos [slug]. */
function resolveRouteFile(pathname: string): { file: string; params: Record<string, string> } | null {
  const segments = pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean)
  let dir = APP_DIR
  const params: Record<string, string> = {}
  for (const seg of segments) {
    const exact = path.join(dir, seg)
    if (existsSync(exact)) {
      dir = exact
      continue
    }
    const dynamic = readdirSync(dir, { withFileTypes: true }).find(
      (d) => d.isDirectory() && /^\[[^.\]]+\]$/.test(d.name),
    )
    if (!dynamic) return null
    params[dynamic.name.slice(1, -1)] = decodeURIComponent(seg)
    dir = path.join(dir, dynamic.name)
  }
  const file = ['route.ts', 'route.tsx'].map((f) => path.join(dir, f)).find(existsSync)
  return file ? { file, params } : null
}

/** Executa a rota localmente e devolve a Response. */
async function callRoute(url: URL, init: RequestInit = {}): Promise<Response> {
  const resolved = resolveRouteFile(url.pathname)
  if (!resolved) return new Response(`Rota não encontrada: ${url.pathname}`, { status: 404 })

  const mod = await import(pathToFileURL(resolved.file).href)
  const method = (init.method ?? 'GET').toUpperCase()
  const handler: Handler | undefined = mod[method]
  if (!handler) return new Response(`Método ${method} não suportado em ${url.pathname}`, { status: 405 })

  const headers = new Headers(init.headers)
  if (process.env.CRON_SECRET && !headers.has('authorization')) {
    headers.set('authorization', `Bearer ${process.env.CRON_SECRET}`)
  }
  // Algumas rotas distinguem a chamada do cron pelo user-agent da Vercel.
  if (!headers.has('user-agent')) headers.set('user-agent', 'vercel-cron/1.0 (github-actions)')

  const req = new NextRequest(url, { ...init, method, headers } as ConstructorParameters<typeof NextRequest>[1])
  return handler(req, { params: resolved.params })
}

// As rotas sabem por aqui que não têm um servidor do site a responder por elas.
process.env.TAREFAS_NO_GITHUB = '1'
// Antes de importar qualquer rota: as chaves são lidas no arranque dos módulos.
const aSimular = process.argv.includes('--simular') ? ativarSimulacao() : null

// Interceta chamadas ao próprio site e resolve-as localmente.
const realFetch = globalThis.fetch
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
  let url: URL | null = null
  try {
    url = new URL(raw)
  } catch {
    /* URL relativo ou inválido: deixa o fetch real decidir */
  }
  if (url && SITE_HOSTS.has(url.hostname) && url.pathname.startsWith('/api/')) {
    const merged: RequestInit = { ...init }
    if (!(typeof input === 'string' || input instanceof URL)) {
      merged.method ??= input.method
      merged.headers ??= input.headers
      merged.body ??= input.body ? await input.text() : undefined
    }
    console.log(`[run-route] ↪ local ${merged.method ?? 'GET'} ${url.pathname}${url.search}`)
    return callRoute(url, merged)
  }
  return realFetch(input, init)
}) as typeof fetch

async function main() {
  const simulacao = await aSimular
  const args = process.argv.slice(2).filter((a) => a !== '--simular')
  const outIdx = args.indexOf('--out')
  const outFile = outIdx >= 0 ? args.splice(outIdx, 2)[1] : null
  let method = 'GET'
  if (args[0] && /^(GET|POST)$/i.test(args[0])) method = args.shift()!.toUpperCase()
  const target = args[0]
  const body = args[1]
  if (!target?.startsWith('/api/')) {
    console.error('Uso: tsx scripts/run-route.ts [GET|POST] /api/caminho?query [corpo-json]')
    process.exit(2)
  }

  const url = new URL(target, BASE_URL)
  console.log(`[run-route] ${method} ${url.pathname}${url.search}`)
  const res = await callRoute(url, {
    method,
    ...(body ? { body, headers: { 'content-type': 'application/json' } } : {}),
  })
  const text = await res.text()
  console.log(`[run-route] HTTP ${res.status}`)
  if (outFile && res.status < 400) {
    mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true })
    writeFileSync(outFile, text)
    console.log(`[run-route] corpo gravado em ${outFile}`)
    return
  }
  console.log(text.length > 4000 ? `${text.slice(0, 4000)}…` : text)
  if (simulacao) console.log(`[simulacao] ${JSON.stringify(simulacao.resumo())}`)
  // Sair já: há ligações (e o servidor da simulação) que ficariam abertas.
  process.exit(res.status >= 400 ? 1 : 0)
}

main().catch((err) => {
  console.error('[run-route] erro:', err)
  process.exit(1)
})
