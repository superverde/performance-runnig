/**
 * POST /api/newsletter  { email }  → subscreve e envia o email de boas-vindas
 * GET  /api/newsletter?secret=...  → (admin) total e últimos 50 subscritores
 */
import { type Env, emProducao, getRedis, json, readJson, safeEqual } from '../../_shared'
import { buildWelcomeHtml } from '../../../lib/newsletter-boas-vindas'

const MAX_EMAIL_LEN = 254

// Envia email de boas-vindas via Resend
async function sendWelcomeEmail(env: Env, email: string): Promise<void> {
  // Na cópia de teste nunca sai nenhum email.
  if (!emProducao(env) || !env.RESEND_API_KEY) return
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.RESEND_API_KEY}` },
    body: JSON.stringify({
      from: 'Performance Running <newsletter@performancerunning.pt>',
      to: [email],
      subject: 'Bem-vindo ao Performance Running',
      html: buildWelcomeHtml(email),
    }),
  })
}


export const onRequestPost: PagesFunction<Env> = async ({ request, env, waitUntil }) => {
  try {
    const body = await readJson<{ email?: unknown }>(request)
    const email = body?.email
    if (!email || typeof email !== 'string' || email.length > MAX_EMAIL_LEN) {
      return json({ error: 'Email invalido.' }, 400)
    }
    const normalized = email.toLowerCase().trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      return json({ error: 'Email invalido.' }, 400)
    }

    const redis = getRedis(env)
    const exists = await redis.sismember('newsletter:subscribers', normalized)
    if (exists) return json({ message: 'already_subscribed' })

    await redis.sadd('newsletter:subscribers', normalized)
    await redis.lpush('newsletter:log', JSON.stringify({ email: normalized, date: new Date().toISOString() }))

    // O email segue em segundo plano: o visitante não espera por ele.
    waitUntil(sendWelcomeEmail(env, normalized).catch(() => {}))

    return json({ message: 'subscribed' })
  } catch (err) {
    console.error('Newsletter route error:', err)
    return json({ error: 'Erro interno.' }, 500)
  }
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const secret = new URL(request.url).searchParams.get('secret') ?? ''
  if (!env.ADMIN_SECRET || !safeEqual(secret, env.ADMIN_SECRET)) return json({ error: 'Forbidden' }, 403)
  const redis = getRedis(env)
  const count = await redis.scard('newsletter:subscribers')
  const recent = await redis.lrange('newsletter:log', 0, 49)
  return json({ count, recent })
}
