import { NextRequest, NextResponse } from 'next/server'
import { saveThreadsToken } from '@/lib/threads-token'
import { estadoValido, pagina, pedirAutorizacao } from '@/lib/pagina-autorizacao'

/**
 * GET /api/threads-auth
 *
 * Renova a autorização do Threads. Abrir este endereço no browser leva à página
 * de consentimento; depois de aprovar, o Threads volta aqui com ?code=, o site
 * troca-o por uma chave de 60 dias e grava-a no Redis (lib/threads-token.ts).
 *
 * Só aceita a conta do site (THREADS_USER_ID), por isso o endereço pode ser
 * público: quem autorizar outra conta não altera nada.
 *
 * Requer THREADS_APP_ID, THREADS_APP_SECRET e THREADS_USER_ID, e este endereço
 * registado como «Redirect URI» na aplicação do Threads.
 */
export const dynamic = 'force-dynamic'

const REDIRECT_URI = 'https://www.performancerunning.pt/api/threads-auth'

export async function GET(req: NextRequest): Promise<NextResponse> {
  const appId = process.env.THREADS_APP_ID
  const appSecret = process.env.THREADS_APP_SECRET
  const contaDoSite = process.env.THREADS_USER_ID
  if (!appId || !appSecret || !contaDoSite) {
    return pagina('Falta configurar o Threads', 'THREADS_APP_ID, THREADS_APP_SECRET ou THREADS_USER_ID não estão definidos na Vercel.', 500)
  }

  if (req.nextUrl.searchParams.get('error')) {
    return pagina('Autorização cancelada', 'O Threads não recebeu a tua aprovação. Nada foi alterado.', 400)
  }

  const code = req.nextUrl.searchParams.get('code')
  if (!code) {
    const url = new URL('https://threads.net/oauth/authorize')
    url.searchParams.set('client_id', appId)
    url.searchParams.set('redirect_uri', REDIRECT_URI)
    url.searchParams.set('scope', 'threads_basic,threads_content_publish')
    url.searchParams.set('response_type', 'code')
    return pedirAutorizacao(url, '/api/threads-auth')
  }
  if (!estadoValido(req)) {
    return pagina('Pedido expirado', 'Abre de novo performancerunning.pt/api/threads-auth para recomeçar.', 400)
  }

  try {
    const curta = await lerJson(await fetch('https://graph.threads.net/oauth/access_token', {
      method: 'POST',
      cache: 'no-store',
      body: new URLSearchParams({
        client_id: appId, client_secret: appSecret, grant_type: 'authorization_code', redirect_uri: REDIRECT_URI, code,
      }),
    }), 'código')

    const longa = await lerJson(await fetch(`https://graph.threads.net/access_token?${new URLSearchParams({
      grant_type: 'th_exchange_token', client_secret: appSecret, access_token: curta.access_token,
    })}`, { cache: 'no-store' }), 'prolongamento')

    const eu = await lerJson(
      await fetch(`https://graph.threads.net/v1.0/me?${new URLSearchParams({ fields: 'id', access_token: longa.access_token })}`, { cache: 'no-store' }),
      'conta',
    )
    if (String(eu.id) !== contaDoSite) {
      return pagina('Conta errada', 'Autorizaste outra conta do Threads. Entra com a do Performance Running e tenta de novo. Nada foi alterado.', 403)
    }

    await saveThreadsToken(longa.access_token, Number(longa.expires_in) || 60 * 86400)
    console.log('[threads-auth] chave nova gravada')
    return pagina('Threads ligado', 'A chave nova ficou gravada no site. Podes fechar esta página.')
  } catch (err) {
    console.error(`[threads-auth] ${err instanceof Error ? err.message : 'erro desconhecido'}`)
    return pagina('Não resultou', 'O Threads recusou o pedido. Nada foi alterado. O motivo ficou nos registos da Vercel.', 502)
  }
}

/** Lê a resposta e, em caso de erro, diz só o passo e a mensagem da Meta, sem chaves. */
async function lerJson(res: Response, passo: string) {
  const d = await res.json()
  if (!res.ok || d.error || d.error_message) {
    throw new Error(`${passo}: ${d.error?.message ?? d.error_message ?? `HTTP ${res.status}`}`)
  }
  return d
}
