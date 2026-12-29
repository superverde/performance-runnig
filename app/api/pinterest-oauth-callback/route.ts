import { NextRequest, NextResponse } from 'next/server'
import { savePinterestRefreshToken } from '@/lib/pinterest'
import { estadoValido, pagina, pedirAutorizacao } from '@/lib/pagina-autorizacao'

/**
 * GET /api/pinterest-oauth-callback
 *
 * Renova a autorização do Pinterest. Abrir este endereço no browser leva à
 * página de consentimento; depois de aprovar, o Pinterest volta aqui com ?code=
 * e o site grava a chave no Redis (lib/pinterest.ts), sem a mostrar.
 *
 * Só aceita a conta que tem o álbum do site (PINTEREST_BOARD_ID), por isso o
 * endereço pode ser público: quem autorizar outra conta não altera nada.
 */
export const dynamic = 'force-dynamic'

const CAMINHO = '/api/pinterest-oauth-callback'
const REDIRECT_URI = `https://www.performancerunning.pt${CAMINHO}`
// Criar um pin num álbum exige também boards:write.
const SCOPE = 'boards:read,boards:write,pins:read,pins:write,user_accounts:read'

export async function GET(req: NextRequest): Promise<NextResponse> {
  const appId = process.env.PINTEREST_APP_ID
  const appSecret = process.env.PINTEREST_APP_SECRET
  const boardId = process.env.PINTEREST_BOARD_ID
  if (!appId || !appSecret || !boardId) {
    return pagina('Falta configurar o Pinterest', 'PINTEREST_APP_ID, PINTEREST_APP_SECRET ou PINTEREST_BOARD_ID não estão definidos na Vercel.', 500)
  }

  if (req.nextUrl.searchParams.get('error')) {
    return pagina('Autorização cancelada', 'O Pinterest não recebeu a tua aprovação. Nada foi alterado.', 400)
  }

  const code = req.nextUrl.searchParams.get('code')
  if (!code) {
    const url = new URL('https://www.pinterest.com/oauth/')
    url.searchParams.set('client_id', appId)
    url.searchParams.set('redirect_uri', REDIRECT_URI)
    url.searchParams.set('response_type', 'code')
    url.searchParams.set('scope', SCOPE)
    return pedirAutorizacao(url, CAMINHO)
  }
  if (!estadoValido(req)) {
    return pagina('Pedido expirado', 'Abre de novo performancerunning.pt/api/pinterest-oauth-callback para recomeçar.', 400)
  }

  try {
    const res = await fetch('https://api.pinterest.com/v5/oauth/token', {
      method: 'POST',
      cache: 'no-store',
      headers: { Authorization: `Basic ${Buffer.from(`${appId}:${appSecret}`).toString('base64')}` },
      body: new URLSearchParams({
        grant_type: 'authorization_code', code, redirect_uri: REDIRECT_URI, continuous_refresh: 'true',
      }),
    })
    const d = await res.json()
    if (!res.ok || !d.access_token || !d.refresh_token) throw new Error(`código: ${d.message ?? `HTTP ${res.status}`}`)

    // A listagem só traz os álbuns da conta que autorizou.
    const albuns = await fetch('https://api.pinterest.com/v5/boards?page_size=250', {
      cache: 'no-store', headers: { Authorization: `Bearer ${d.access_token}` },
    })
    const lista = await albuns.json()
    if (!albuns.ok) throw new Error(`álbuns: ${lista.message ?? `HTTP ${albuns.status}`}`)
    if (!(lista.items ?? []).some((b: { id: string }) => String(b.id) === boardId)) {
      return pagina('Conta errada', 'Esta conta do Pinterest não tem o álbum do site. Entra com a do Performance Running e tenta de novo. Nada foi alterado.', 403)
    }

    await savePinterestRefreshToken(d.refresh_token)
    console.log('[pinterest-auth] chave nova gravada')
    return pagina('Pinterest ligado', 'A chave nova ficou gravada no site. Podes fechar esta página.')
  } catch (err) {
    console.error(`[pinterest-auth] ${err instanceof Error ? err.message : 'erro desconhecido'}`)
    return pagina('Não resultou', 'O Pinterest recusou o pedido. Nada foi alterado. O motivo ficou nos registos da Vercel.', 502)
  }
}
