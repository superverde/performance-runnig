/**
 * GET /api/newsletter/count → { count } (público, sem dados pessoais).
 * Fica em cache 5 min na rede da Cloudflare: poupa chamadas ao Redis.
 */
import { type Env, getRedis, json } from '../../_shared'

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const count = await getRedis(env).scard('newsletter:subscribers')
    return json({ count }, 200, { 'Cache-Control': 'public, max-age=300' })
  } catch (err) {
    console.error('Newsletter count route error:', err)
    return json({ count: 0 })
  }
}
