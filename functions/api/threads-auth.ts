/**
 * GET /api/threads-auth — renova a autorização do Threads.
 *
 * Abrir o endereço no browser leva à página de consentimento; depois de aprovar,
 * o Threads volta aqui com ?code=, troca-se por uma chave de 60 dias e grava-se
 * no Redis, no formato de lib/threads-token.ts (que as tarefas leem).
 *
 * Só aceita a conta do site (THREADS_USER_ID), por isso o endereço pode ser
 * público: quem autorizar outra conta não altera nada.
 */
import { type Env, emProducao, getRedis } from '../_shared'
import { copiaDeTeste, estadoValido, pagina, pedirAutorizacao } from '../_autorizacao'

type EnvThreads = Env & { THREADS_APP_ID?: string; THREADS_APP_SECRET?: string; THREADS_USER_ID?: string }

const CAMINHO = '/api/threads-auth'
const REDIRECT_URI = `https://www.performancerunning.pt${CAMINHO}`

interface RespostaMeta {
  access_token: string
  expires_in?: number
  id?: string
}

/** Lê a resposta e, em caso de erro, diz só o passo e a mensagem da Meta, sem chaves. */
async function lerJson(res: Response, passo: string): Promise<RespostaMeta> {
  const d = (await res.json()) as RespostaMeta & { error?: { message?: string }; error_message?: string }
  if (!res.ok || d.error || d.error_message) throw new Error(`${passo}: ${d.error?.message ?? d.error_message ?? `HTTP ${res.status}`}`)
  return d
}

export const onRequestGet: PagesFunction<EnvThreads> = async ({ request, env }) => {
  if (!emProducao(env)) return copiaDeTeste()
  const { THREADS_APP_ID: appId, THREADS_APP_SECRET: appSecret, THREADS_USER_ID: contaDoSite } = env
  if (!appId || !appSecret || !contaDoSite) {
    return pagina('Falta configurar o Threads', 'THREADS_APP_ID, THREADS_APP_SECRET ou THREADS_USER_ID não estão definidos na Cloudflare.', 500)
  }

  const q = new URL(request.url).searchParams
  if (q.get('error')) return pagina('Autorização cancelada', 'O Threads não recebeu a tua aprovação. Nada foi alterado.', 400)

  const code = q.get('code')
  if (!code) {
    const url = new URL('https://threads.net/oauth/authorize')
    url.searchParams.set('client_id', appId)
    url.searchParams.set('redirect_uri', REDIRECT_URI)
    url.searchParams.set('scope', 'threads_basic,threads_content_publish')
    url.searchParams.set('response_type', 'code')
    return pedirAutorizacao(url, CAMINHO)
  }
  if (!estadoValido(request)) return pagina('Pedido expirado', `Abre de novo performancerunning.pt${CAMINHO} para recomeçar.`, 400)

  try {
    const curta = await lerJson(await fetch('https://graph.threads.net/oauth/access_token', {
      method: 'POST',
      body: new URLSearchParams({ client_id: appId, client_secret: appSecret, grant_type: 'authorization_code', redirect_uri: REDIRECT_URI, code }),
    }), 'código')
    const longa = await lerJson(await fetch(`https://graph.threads.net/access_token?${new URLSearchParams({
      grant_type: 'th_exchange_token', client_secret: appSecret, access_token: curta.access_token,
    })}`), 'prolongamento')
    const eu = await lerJson(
      await fetch(`https://graph.threads.net/v1.0/me?${new URLSearchParams({ fields: 'id', access_token: longa.access_token })}`), 'conta',
    )
    if (String(eu.id) !== contaDoSite) {
      return pagina('Conta errada', 'Autorizaste outra conta do Threads. Entra com a do Performance Running e tenta de novo. Nada foi alterado.', 403)
    }

    const agora = Date.now()
    // Os mesmos campos de StoredThreadsToken (lib/threads-token.ts).
    const guardar = {
      accessToken: longa.access_token,
      expiresAt: agora + (Number(longa.expires_in) || 60 * 86400) * 1000,
      refreshedAt: agora,
      lastError: null,
      lastErrorAt: null,
    }
    await getRedis(env).set('threads:token', guardar)
    console.log('[threads-auth] chave nova gravada')
    return pagina('Threads ligado', 'A chave nova ficou gravada no site. Podes fechar esta página.')
  } catch (err) {
    console.error(`[threads-auth] ${err instanceof Error ? err.message : 'erro desconhecido'}`)
    return pagina('Não resultou', 'O Threads recusou o pedido. Nada foi alterado. O motivo ficou nos registos da Cloudflare.', 502)
  }
}
