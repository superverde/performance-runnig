import { createHash } from 'crypto'
import { redis } from '@/lib/redis'

/**
 * Chave da página do Facebook, usada para publicar no Facebook e no Instagram.
 *
 * Em META_PAGE_ACCESS_TOKEN pode estar a chave da página (não expira) ou, por
 * engano, a de utilizador que o Graph API Explorer gera (dura cerca de 1 hora e
 * não serve para publicar no Facebook). Nesse caso o site troca-a uma vez pela
 * da página, com META_APP_ID e META_APP_SECRET, e guarda-a no Redis, tal como
 * já faz com a do Threads (lib/threads-token.ts).
 *
 * Se a variável de ambiente mudar, a chave guardada deixa de ser usada e a troca
 * é refeita. A chave nunca é escrita em registos nem devolvida por rotas.
 */
const CHAVE_REDIS = 'meta:page-token'
const GRAPH = 'https://graph.facebook.com/v19.0'

interface ChaveGuardada {
  accessToken: string
  /** Impressão digital da variável de ambiente que deu origem a esta chave. */
  origem: string
}

export interface EstadoChaveMeta {
  ok: boolean
  /** De onde vem a chave em uso. */
  fonte: 'redis' | 'troca' | 'ambiente'
  tipo?: string
  /** true quando a Meta confirma que não expira. */
  permanente?: boolean
  permissoes?: string[]
  erro?: string
}

const utilizavel = (v: string | undefined | null): v is string => !!v && v !== 'placeholder'
const impressao = (v: string) => createHash('sha256').update(v).digest('hex')

/** Leitura à Meta, com uma segunda tentativa quando o erro é temporário. O erro diz o passo que falhou. */
async function lerMeta(passo: string, caminho: string, params: Record<string, string>, base = GRAPH) {
  let erro = ''
  for (let tentativa = 0; tentativa < 2; tentativa++) {
    if (tentativa) await new Promise((r) => setTimeout(r, 1500))
    try {
      const res = await fetch(`${base}/${caminho}?${new URLSearchParams(params)}`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      })
      const d = await res.json()
      if (res.ok && !d.error) return d
      erro = `${d.error?.message ?? 'erro'} (código ${d.error?.code ?? res.status}${d.error?.error_subcode ? `/${d.error.error_subcode}` : ''})`
      const temporario = d.error?.is_transient === true || [1, 2].includes(d.error?.code) || res.status >= 500
      if (!temporario) break
    } catch (err) {
      erro = err instanceof Error ? err.name : 'erro de rede'
    }
  }
  throw new Error(`${passo}: ${erro}`)
}

async function inspecionar(token: string, appId: string, appSecret: string) {
  const { data } = await lerMeta('verificação', 'debug_token', { input_token: token, access_token: `${appId}|${appSecret}` })
  return {
    tipo: data?.type as string | undefined,
    permanente: data?.is_valid === true && data?.type === 'PAGE' && data?.expires_at === 0,
    permissoes: (data?.scopes ?? []) as string[],
  }
}

async function obter(): Promise<{ token?: string; estado: EstadoChaveMeta }> {
  const ambiente = process.env.META_PAGE_ACCESS_TOKEN
  if (!utilizavel(ambiente)) return { estado: { ok: false, fonte: 'ambiente', erro: 'META_PAGE_ACCESS_TOKEN em falta' } }

  const origem = impressao(ambiente)
  const guardada = await redis.get<ChaveGuardada>(CHAVE_REDIS).catch(() => null)
  if (guardada?.accessToken && guardada.origem === origem) {
    return { token: guardada.accessToken, estado: { ok: true, fonte: 'redis' } }
  }

  const appId = process.env.META_APP_ID
  const appSecret = process.env.META_APP_SECRET
  const pageId = process.env.META_PAGE_ID
  if (!utilizavel(appId) || !utilizavel(appSecret) || !utilizavel(pageId)) {
    return { token: ambiente, estado: { ok: false, fonte: 'ambiente', erro: 'META_APP_ID, META_APP_SECRET ou META_PAGE_ID em falta' } }
  }

  try {
    // Se a verificação falhar, segue-se para a troca na mesma.
    const atual = await inspecionar(ambiente, appId, appSecret).catch(() => null)
    if (atual?.permanente) return { token: ambiente, estado: { ok: true, fonte: 'ambiente', ...atual } }

    const trocar = (passo: string, chave: string) =>
      lerMeta(passo, 'oauth/access_token', {
        grant_type: 'fb_exchange_token', client_id: appId, client_secret: appSecret, fb_exchange_token: chave,
      }, 'https://graph.facebook.com')
    const pedirPagina = (passo: string, chave: string) =>
      lerMeta(passo, pageId, { fields: 'access_token', access_token: chave })

    // Uma chave de utilizador já prolongada (botão «Extend» do Access Token Debugger)
    // dá logo a chave permanente da página, sem precisar da troca.
    const direta = await pedirPagina('página', ambiente).catch(() => null)
    if (direta?.access_token) {
      const estado = await inspecionar(direta.access_token, appId, appSecret).catch(() => null)
      if (estado?.permanente) {
        await redis.set(CHAVE_REDIS, { accessToken: direta.access_token, origem } satisfies ChaveGuardada).catch(() => null)
        return { token: direta.access_token, estado: { ok: true, fonte: 'troca', ...estado } }
      }
    }

    // Caminho normal: prolongar a chave de utilizador e pedir com ela a da página.
    // Se a Meta falhar, tenta-se pela ordem inversa: pedir a da página e prolongá-la.
    const pagina = await trocar('troca', ambiente)
      .then((longa) => pedirPagina('chave da página', longa.access_token))
      .catch(async (err) => {
        const curta = await pedirPagina(`${err.message}; página`, ambiente)
        return trocar(`${err.message}; troca da página`, curta.access_token)
      })
    if (!pagina.access_token) throw new Error('A Meta não devolveu a chave da página')

    const nova = await inspecionar(pagina.access_token, appId, appSecret)
    // Só se guarda uma chave que não expira; uma temporária serve apenas para agora.
    if (nova.permanente) await redis.set(CHAVE_REDIS, { accessToken: pagina.access_token, origem } satisfies ChaveGuardada)
    return { token: pagina.access_token, estado: { ok: nova.permanente, fonte: 'troca', ...nova } }
  } catch (err) {
    const erro = err instanceof Error ? err.message : 'erro desconhecido'
    console.error(`[meta-token] troca falhou: ${erro}`)
    // A chave do ambiente já não serve, mas a da página que o site guardou pode servir.
    // É o caso do GitHub, cujo segredo é uma cópia da chave de utilizador, que expira.
    if (guardada?.accessToken) {
      const estado = await inspecionar(guardada.accessToken, appId, appSecret).catch(() => null)
      if (estado?.permanente) return { token: guardada.accessToken, estado: { ok: true, fonte: 'redis', ...estado } }
    }
    // Recurso: a chave da página pedida sem a troca. Dura pouco, por isso não se guarda.
    const pagina = await lerMeta('recurso', pageId, { fields: 'access_token', access_token: ambiente }).catch(() => null)
    return { token: pagina?.access_token ?? ambiente, estado: { ok: false, fonte: 'ambiente', erro } }
  }
}

/** Chave a usar para publicar no Facebook e no Instagram. */
export async function getMetaPageToken(): Promise<string | undefined> {
  return (await obter()).token
}

/** Estado da chave em uso, confirmado junto da Meta. Nunca inclui a chave. */
export async function verificarChaveMeta(): Promise<EstadoChaveMeta> {
  const { token, estado } = await obter()
  const appId = process.env.META_APP_ID
  const appSecret = process.env.META_APP_SECRET
  if (!token || estado.fonte !== 'redis' || !utilizavel(appId) || !utilizavel(appSecret)) return estado
  try {
    const atual = await inspecionar(token, appId, appSecret)
    return { ...estado, ...atual, ok: atual.permanente }
  } catch (err) {
    return { ...estado, ok: false, erro: err instanceof Error ? err.message : 'erro desconhecido' }
  }
}
