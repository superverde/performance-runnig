/**
 * Utilitários partilhados pelas Cloudflare Pages Functions (pasta functions/).
 *
 * Estas funções substituem, na Cloudflare, as rotas app/api/* que o site tinha
 * na Vercel. Correm no runtime Workers (Web APIs, sem `fs` nem `crypto` do
 * Node), por isso falam com o Redis (Upstash) por HTTP e usam Web Crypto.
 * Limite do plano gratuito: 10 ms de CPU por pedido — todas estas rotas
 * gastam o tempo à espera de rede (Redis, Resend, Groq), que não conta.
 */
import { Redis } from '@upstash/redis/cloudflare'
import { redisDeTeste } from './_redis-teste'

export interface Env {
  /** Só o valor «producao» liga os dados e os emails reais. Ver emProducao(). */
  AMBIENTE?: string
  UPSTASH_REDIS_REST_URL: string
  UPSTASH_REDIS_REST_TOKEN: string
  RESEND_API_KEY?: string
  ADMIN_SECRET?: string
  GROQ_API_KEY?: string
  INTERNAL_API_KEY?: string
}

/**
 * A cópia de teste e o site a sério usam o mesmo código. Por segurança, tudo é
 * teste até alguém definir AMBIENTE=producao no projeto da Cloudflare: mesmo
 * que as chaves reais lá estejam, sem isso não se escreve no Redis nem saem
 * emails.
 */
export function emProducao(env: Env): boolean {
  return env.AMBIENTE === 'producao'
}

/** Cliente Redis ligado às variáveis de ambiente do pedido (em teste, memória). */
export function getRedis(env: Env): Redis {
  if (!emProducao(env)) return redisDeTeste as unknown as Redis
  return new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN })
}

/** Resposta JSON (equivalente ao NextResponse.json do Next). */
export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  })
}

/** Resposta HTML. */
export function html(body: string, status = 200): Response {
  return new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })
}

/** Lê o corpo JSON; devolve null se for inválido. */
export async function readJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T
  } catch {
    return null
  }
}

/** SHA-256 em hexadecimal (Web Crypto). */
export async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** IP do visitante, como a Cloudflare o vê. */
export function clientIp(request: Request): string {
  return (
    request.headers.get('CF-Connecting-IP') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'desconhecido'
  )
}

/** Comparação de segredos em tempo constante (evita ataques por temporização). */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}
