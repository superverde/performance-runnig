import { NextRequest, NextResponse } from 'next/server'
import { verificarChaveMeta } from '@/lib/meta-token'

/**
 * GET /api/cron/meta-token
 *
 * Confirma junto da Meta que a chave de publicação no Facebook e no Instagram
 * está válida e, se for preciso, troca-a pela da página (ver lib/meta-token.ts).
 * Não publica nada nem devolve a chave. Corre todos os dias antes das publicações.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }
  const estado = await verificarChaveMeta()
  console.log(`[meta-token] ${JSON.stringify(estado)}`)
  return NextResponse.json(estado, { status: estado.ok ? 200 : 500 })
}
