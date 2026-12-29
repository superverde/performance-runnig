import { buildWelcomeHtml } from '@/lib/newsletter-boas-vindas'
import { NextRequest, NextResponse } from 'next/server'
import { redis } from '@/lib/redis'

// Envia email de boas-vindas via Resend
async function sendWelcomeEmail(email: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from: 'Performance Running <newsletter@performancerunning.pt>',
      to: [email],
      subject: 'Bem-vindo ao Performance Running',
      html: buildWelcomeHtml(email),
    }),
  })
}


export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email invalido.' }, { status: 400 })
    }
    const normalized = email.toLowerCase().trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      return NextResponse.json({ error: 'Email invalido.' }, { status: 400 })
    }

    const exists = await redis.sismember('newsletter:subscribers', normalized)
    if (exists) {
      return NextResponse.json({ message: 'already_subscribed' })
    }

    await redis.sadd('newsletter:subscribers', normalized)
    await redis.lpush('newsletter:log', JSON.stringify({
      email: normalized,
      date: new Date().toISOString(),
    }))

    await sendWelcomeEmail(normalized).catch(() => {})

    return NextResponse.json({ message: 'subscribed' })
  } catch (err) {
    console.error('Newsletter route error:', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret')
  if (secret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const count = await redis.scard('newsletter:subscribers')
  const log = await redis.lrange('newsletter:log', 0, 49)
  return NextResponse.json({ count, recent: log })
}
