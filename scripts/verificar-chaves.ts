/**
 * Confirma as chaves reais sem publicar, enviar nem gravar nada: cada serviço é
 * só lido. Nunca escreve o valor de uma chave, apenas se funciona.
 * Uso: npx tsx scripts/verificar-chaves.ts (corre no workflow tarefas-agendadas.yml)
 */
import { appendFileSync } from 'node:fs'

const env = process.env
type Resultado = [estado: '✅' | '⚠️' | '❌', nota: string]

async function pedir(url: string, headers: Record<string, string> = {}, corpo?: unknown) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(15_000), ...(corpo ? { method: 'POST', body: JSON.stringify(corpo) } : {}) })
  const d = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, d, res }
}
/** Diz o que está mal no endereço da base de dados, sem o mostrar. */
function erroNoEndereco(v: string): string {
  if (/^UPSTASH|=/.test(v)) return 'tem o nome da variável colado; deve ter só o endereço'
  if (/["'\s]/.test(v.trim())) return 'tem aspas ou espaços a mais'
  if (/^rediss?:/.test(v)) return 'é o endereço redis://; tem de ser o da REST API, que começa por https://'
  if (!/^https:\/\//.test(v)) return /upstash\.io/.test(v) ? 'falta https:// no início' : 'não é um endereço: tem de começar por https:// e acabar em .upstash.io'
  if (!/\.upstash\.io\/?$/.test(v.trim())) return 'não acaba em .upstash.io'
  return ''
}
const redis = async (...comando: string[]) => {
  const mal = erroNoEndereco(env.UPSTASH_REDIS_REST_URL!)
  if (mal) throw new Error(`UPSTASH_REDIS_REST_URL: ${mal}`)
  const r = await pedir(env.UPSTASH_REDIS_REST_URL!, { Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}` }, comando)
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.d.result
}
/** Só erros escritos aqui ou códigos de rede: outros textos podiam trazer o valor de uma chave. */
const motivo = (err: unknown) => {
  if (!(err instanceof Error)) return 'erro'
  if (err.constructor === Error) return err.message
  const codigo = (err.cause as { code?: string } | undefined)?.code
  return codigo === 'ENOTFOUND' ? 'o endereço não existe' : codigo ?? err.name
}
const lerJson = (v: unknown) => { try { return typeof v === 'string' ? JSON.parse(v) : v } catch { return v } }

const VERIFICACOES: { nome: string; chaves: string[]; depois?: true; ver: () => Promise<Resultado> }[] = [
  {
    nome: 'Base de dados (Upstash)', chaves: ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
    ver: async () => (await redis('SCARD', 'newsletter:subscribers')) > 0 ? ['✅', 'é a base de dados do site'] : ['❌', 'responde, mas está vazia: não é a do site'],
  },
  {
    nome: 'Emails (Resend)', chaves: ['RESEND_API_KEY'],
    ver: async () => {
      const r = await pedir('https://api.resend.com/domains', { Authorization: `Bearer ${env.RESEND_API_KEY}` })
      if (r.ok || r.d.name === 'restricted_api_key') return ['✅', '']
      return ['❌', `recusada (HTTP ${r.status})`]
    },
  },
  {
    nome: 'IA dos textos e da consulta (Groq)', chaves: ['GROQ_API_KEY'],
    ver: async () => {
      const r = await pedir('https://api.groq.com/openai/v1/models', { Authorization: `Bearer ${env.GROQ_API_KEY}` })
      return r.ok ? ['✅', ''] : ['❌', `recusada (HTTP ${r.status})`]
    },
  },
  {
    nome: 'Facebook e Instagram (Meta)',
    chaves: ['META_APP_ID', 'META_APP_SECRET', 'META_PAGE_ID', 'META_PAGE_ACCESS_TOKEN', 'META_IG_ACCOUNT_ID'],
    ver: async () => {
      const graph = 'https://graph.facebook.com/v19.0'
      const app = await pedir(`${graph}/${env.META_APP_ID}?${new URLSearchParams({ fields: 'id', access_token: `${env.META_APP_ID}|${env.META_APP_SECRET}` })}`)
      const chave = await pedir(`${graph}/${env.META_PAGE_ID}?${new URLSearchParams({ fields: 'id', access_token: env.META_PAGE_ACCESS_TOKEN! })}`)
      // A que app pertence a chave da página, e que forma tem o segredo (nunca o valor).
      if (!app.ok) {
        const dona = await pedir(`${graph}/app?${new URLSearchParams({ fields: 'id,name', access_token: env.META_PAGE_ACCESS_TOKEN! })}`)
        const seg = env.META_APP_SECRET!
        const forma = /^[0-9a-f]{32}$/.test(seg) ? 'tem a forma certa' : `não tem 32 letras e números (tem ${seg.length}${seg !== seg.trim() ? ', com espaços à volta' : ''})`
        const troca = seg.trim() === env.THREADS_APP_SECRET?.trim() ? '; é igual ao THREADS_APP_SECRET' : ''
        console.log(`Meta: a chave da página é da app ${dona.d.id ?? '?'} (${dona.d.name ?? dona.d.error?.message}); o segredo ${forma}${troca}`)
      }
      // Tal como lib/meta-token.ts: se a do segredo expirou, vale a permanente que o site guardou.
      if (app.ok && !chave.ok) {
        const g = lerJson(await redis('GET', 'meta:page-token'))
        const { d } = await pedir(`${graph}/debug_token?${new URLSearchParams({ input_token: g?.accessToken ?? '', access_token: `${env.META_APP_ID}|${env.META_APP_SECRET}` })}`)
        if (d.data?.is_valid && d.data.type === 'PAGE' && d.data.expires_at === 0) return ['✅', 'a do segredo expirou; usa-se a da página guardada pelo site, que não expira']
      }
      const mas = [!app.ok && `META_APP_SECRET: ${app.d.error?.message ?? app.status}`, !chave.ok && `META_PAGE_ACCESS_TOKEN: ${chave.d.error?.message ?? chave.status}`].filter(Boolean)
      if (mas.length) return ['❌', [...mas, app.ok && 'META_APP_SECRET está bom', chave.ok && 'META_PAGE_ACCESS_TOKEN está boa'].filter(Boolean).join('; ')]
      const { d } = await pedir(`${graph}/debug_token?${new URLSearchParams({ input_token: env.META_PAGE_ACCESS_TOKEN!, access_token: `${env.META_APP_ID}|${env.META_APP_SECRET}` })}`)
      if (!d.data?.is_valid) return ['❌', d.error?.message ?? d.data?.error?.message ?? 'chave inválida']
      const p = await pedir(`${graph}/${env.META_PAGE_ID}?${new URLSearchParams({ fields: 'instagram_business_account', access_token: env.META_PAGE_ACCESS_TOKEN! })}`)
      if (!p.ok) return ['❌', `página: ${p.d.error?.message ?? `HTTP ${p.status}`}`]
      if (p.d.instagram_business_account?.id && p.d.instagram_business_account.id !== env.META_IG_ACCOUNT_ID) return ['❌', 'META_IG_ACCOUNT_ID não é o da página']
      if (d.data.type === 'PAGE' && d.data.expires_at === 0) return ['✅', 'chave da página, não expira']
      return ['⚠️', `chave do tipo ${d.data.type}: o site troca-a pela da página`]
    },
  },
  {
    // O número da conta é público: serve para o escrever no workflow, em vez de o pedir.
    nome: 'Threads (publicar)', chaves: ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
    ver: async () => {
      const g = lerJson(await redis('GET', 'threads:token'))
      if (!g?.accessToken) return ['⚠️', 'sem autorização guardada: abrir /api/threads-auth']
      const r = await pedir(`https://graph.threads.net/v1.0/me?${new URLSearchParams({ fields: 'id,username', access_token: g.accessToken })}`)
      if (!r.ok) return ['⚠️', 'autorização expirada: abrir /api/threads-auth']
      const dias = `válida mais ${Math.floor((g.expiresAt - Date.now()) / 86_400_000)} dias`
      if (!env.THREADS_USER_ID) return ['⚠️', `${dias}; falta pôr no workflow THREADS_USER_ID ${r.d.id}`]
      return String(r.d.id) === env.THREADS_USER_ID ? ['✅', dias] : ['❌', `THREADS_USER_ID devia ser ${r.d.id} (@${r.d.username}, ${dias})`]
    },
  },
  { nome: 'Threads (renovar à mão)', chaves: ['THREADS_APP_SECRET'], depois: true, ver: async () => ['✅', 'definida'] },
  {
    // Pedir uma chave nova gastaria a guardada, por isso só se vê se existe.
    nome: 'Pinterest', depois: true, chaves: ['PINTEREST_APP_ID', 'PINTEREST_APP_SECRET', 'PINTEREST_BOARD_ID'],
    ver: async () => (await redis('EXISTS', 'pinterest:refresh-token')) ? ['✅', 'autorização guardada (não testada)'] : ['⚠️', 'sem autorização guardada: abrir /api/pinterest-oauth-callback'],
  },
  {
    nome: 'Agendador → GitHub', chaves: ['GH_ACTIONS_PAT'],
    ver: async () => {
      const h = { Authorization: `Bearer ${env.GH_ACTIONS_PAT}`, 'User-Agent': 'verificar-chaves' }
      const wf = 'https://api.github.com/repos/superverde/performance-runnig/actions/workflows'
      const r = await pedir(wf, h)
      if (!r.ok) return ['❌', `recusada (HTTP ${r.status})`]
      // Um ramo que não existe: nada arranca. 422 = pode lançar tarefas; 403/404 = não pode.
      const l = await pedir(`${wf}/daily-articles.yml/dispatches`, h, { ref: 'ramo-que-nao-existe' })
      if (l.status !== 422) return ['❌', `válida, mas sem Actions «Read and write» (HTTP ${l.status})`]
      const fim = r.res.headers.get('github-authentication-token-expiration')
      const ambitos = r.res.headers.get('x-oauth-scopes')
      return ['✅', `pode lançar tarefas; ${fim ? `expira a ${fim.slice(0, 10)}` : 'não expira'}${ambitos ? `; token clássico (${ambitos})` : ''}`]
    },
  },
  {
    nome: 'Cloudflare', chaves: ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID'],
    ver: async () => {
      const api = 'https://api.cloudflare.com/client/v4'
      const h = { Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' }
      const conta = env.CLOUDFLARE_ACCOUNT_ID!
      const falta: string[] = []
      if (!(await pedir(`${api}/accounts/${conta}/pages/projects`, h)).ok) falta.push('Cloudflare Pages: Edit')
      // Listar os Workers é permitido sem esta permissão; ler um em concreto não.
      if ((await pedir(`${api}/accounts/${conta}/workers/scripts/performancerunning-agendador-teste/secrets`, h)).status === 403) falta.push('Workers Scripts: Edit')
      const ontem = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)
      const g = await pedir(`${api}/graphql`, h, {
        query: `query ($c: string) { viewer { accounts(filter: { accountTag: $c }) { rumPageloadEventsAdaptiveGroups(limit: 1, filter: { AND: [{ date: "${ontem}" }, { bot: 0 }] }) { count sum { visits } } } } }`,
        variables: { c: conta },
      })
      if (!g.ok || g.d.errors?.length || !g.d.data?.viewer?.accounts?.length) falta.push(`Account Analytics: Read (${g.d.errors?.[0]?.message ?? `HTTP ${g.status}`})`)
      return falta.length ? ['❌', `falta à chave: ${falta.join(', ')}`] : ['✅', '']
    },
  },
  { nome: 'Página dos afiliados e votos das sondagens', chaves: ['INTERNAL_API_KEY'], ver: async () => ['✅', 'definida'] },
  { nome: 'Lista de subscritores (administração)', chaves: ['ADMIN_SECRET'], depois: true, ver: async () => ['✅', 'definida'] },
]

async function main() {
  const linhas: string[] = []
  let falhas = 0
  for (const v of VERIFICACOES) {
    const faltam = v.chaves.filter((c) => !env[c])
    const [estado, nota] = faltam.length
      ? ([v.depois ? '⚠️' : '❌', `por definir${v.depois ? ', pode ficar para depois' : ''}: ${faltam.join(', ')}`] as Resultado)
      : await v.ver().catch((err): Resultado => ['❌', motivo(err)])
    if (estado === '❌') falhas++
    linhas.push(`| ${estado} | ${v.nome} | ${nota} |`)
    console.log(linhas[linhas.length - 1])
  }
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `### Chaves\n\n| | Serviço | Nota |\n|---|---|---|\n${linhas.join('\n')}\n`)
  console.log(falhas ? `${falhas} por resolver.` : 'Todas as chaves funcionam.')
}
main()
