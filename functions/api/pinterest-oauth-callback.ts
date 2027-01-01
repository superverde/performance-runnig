/**
 * GET /api/pinterest-oauth-callback — renova a autorização do Pinterest.
 *
 * Abrir o endereço no browser leva à página de consentimento; depois de aprovar,
 * o Pinterest volta aqui com ?code= e a chave fica no Redis (a que lib/pinterest.ts
 * lê), sem ser mostrada.
 *
 * Só aceita a conta que tem o álbum do site (PINTEREST_BOARD_ID), por isso o
 * endereço pode ser público: quem autorizar outra conta não altera nada.
 */
import { type Env, emProducao, getRedis } from '../_shared'
import { copiaDeTeste, estadoValido, pagina, pedirAutorizacao } from '../_autorizacao'

type EnvPinterest = Env & { PINTEREST_APP_ID?: string; PINTEREST_APP_SECRET?: string; PINTEREST_BOARD_ID?: string }

const CAMINHO = '/api/pinterest-oauth-callback'
const REDIRECT_URI = `https://www.performancerunning.pt${CAMINHO}`
// Criar um pin num álbum exige também boards:write.
const SCOPE = 'boards:read,boards:write,pins:read,pins:write,user_accounts:read'

export const onRequestGet: PagesFunction<EnvPinterest> = async ({ request, env }) => {
  if (!emProducao(env)) return copiaDeTeste()
  const { PINTEREST_APP_ID: appId, PINTEREST_APP_SECRET: appSecret, PINTEREST_BOARD_ID: boardId } = env
  if (!appId || !appSecret || !boardId) {
    return pagina('Falta configurar o Pinterest', 'PINTEREST_APP_ID, PINTEREST_APP_SECRET ou PINTEREST_BOARD_ID não estão definidos na Cloudflare.', 500)
  }

  const q = new URL(request.url).searchParams
  if (q.get('error')) return pagina('Autorização cancelada', 'O Pinterest não recebeu a tua aprovação. Nada foi alterado.', 400)

  const code = q.get('code')
  if (!code) {
    const url = new URL('https://www.pinterest.com/oauth/')
    url.searchParams.set('client_id', appId)
    url.searchParams.set('redirect_uri', REDIRECT_URI)
    url.searchParams.set('response_type', 'code')
    url.searchParams.set('scope', SCOPE)
    return pedirAutorizacao(url, CAMINHO)
  }
  if (!estadoValido(request)) return pagina('Pedido expirado', `Abre de novo performancerunning.pt${CAMINHO} para recomeçar.`, 400)

  try {
    const res = await fetch('https://api.pinterest.com/v5/oauth/token', {
      method: 'POST',
      headers: { Authorization: `Basic ${btoa(`${appId}:${appSecret}`)}` },
      body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT_URI, continuous_refresh: 'true' }),
    })
    const d = (await res.json()) as { access_token?: string; refresh_token?: string; message?: string }
    if (!res.ok || !d.access_token || !d.refresh_token) throw new Error(`código: ${d.message ?? `HTTP ${res.status}`}`)

    // A listagem só traz os álbuns da conta que autorizou.
    const albuns = await fetch('https://api.pinterest.com/v5/boards?page_size=250', { headers: { Authorization: `Bearer ${d.access_token}` } })
    const lista = (await albuns.json()) as { items?: { id: string }[]; message?: string }
    if (!albuns.ok) throw new Error(`álbuns: ${lista.message ?? `HTTP ${albuns.status}`}`)
    if (!(lista.items ?? []).some((b) => String(b.id) === boardId)) {
      return pagina('Conta errada', 'Esta conta do Pinterest não tem o álbum do site. Entra com a do Performance Running e tenta de novo. Nada foi alterado.', 403)
    }

    await getRedis(env).set('pinterest:refresh-token', d.refresh_token)
    console.log('[pinterest-auth] chave nova gravada')
    return pagina('Pinterest ligado', 'A chave nova ficou gravada no site. Podes fechar esta página.')
  } catch (err) {
    console.error(`[pinterest-auth] ${err instanceof Error ? err.message : 'erro desconhecido'}`)
    return pagina('Não resultou', 'O Pinterest recusou o pedido. Nada foi alterado. O motivo ficou nos registos da Cloudflare.', 502)
  }
}
