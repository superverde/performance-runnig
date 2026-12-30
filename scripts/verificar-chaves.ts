/**
 * Confirma as chaves reais sem publicar, enviar nem gravar nada: cada serviço é
 * só lido. Nunca escreve o valor de uma chave, apenas se funciona.
 * Uso: npx tsx scripts/verificar-chaves.ts (corre no workflow tarefas-agendadas.yml)
 */
import { appendFileSync } from 'node:fs'
import { TwitterApi } from 'twitter-api-v2'

const env = process.env
type Resultado = [estado: '✅' | '⚠️' | '❌', nota: string]

async function pedir(url: string, headers: Record<string, string> = {}, corpo?: unknown) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(15_000), ...(corpo ? { method: 'POST', body: JSON.stringify(corpo) } : {}) })
  const d = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, d, res }
}
const redis = async (...comando: string[]) => {
  const r = await pedir(env.UPSTASH_REDIS_REST_URL!, { Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}` }, comando)
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.d.result
}
const lerJson = (v: unknown) => { try { return typeof v === 'string' ? JSON.parse(v) : v } catch { return v } }

const VERIFICACOES: { nome: string; chaves: string[]; ver: () => Promise<Resultado> }[] = [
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
    nome: 'Threads', chaves: ['THREADS_APP_ID', 'THREADS_APP_SECRET', 'THREADS_USER_ID'],
    ver: async () => {
      const g = lerJson(await redis('GET', 'threads:token'))
      if (!g?.accessToken) return ['⚠️', 'sem autorização guardada: abrir /api/threads-auth']
      const r = await pedir(`https://graph.threads.net/v1.0/me?${new URLSearchParams({ fields: 'id', access_token: g.accessToken })}`)
      if (!r.ok) return ['⚠️', 'autorização expirada: abrir /api/threads-auth']
      return String(r.d.id) === env.THREADS_USER_ID ? ['✅', `válida mais ${Math.floor((g.expiresAt - Date.now()) / 86_400_000)} dias`] : ['❌', 'THREADS_USER_ID é de outra conta']
    },
  },
  {
    // Pedir uma chave nova gastaria a guardada, por isso só se vê se existe.
    nome: 'Pinterest', chaves: ['PINTEREST_APP_ID', 'PINTEREST_APP_SECRET', 'PINTEREST_BOARD_ID'],
    ver: async () => (await redis('EXISTS', 'pinterest:refresh-token')) ? ['✅', 'autorização guardada (não testada)'] : ['⚠️', 'sem autorização guardada: abrir /api/pinterest-oauth-callback'],
  },
  {
    nome: 'X', chaves: ['X_API_KEY', 'X_API_SECRET', 'X_ACCESS_TOKEN', 'X_ACCESS_TOKEN_SECRET'],
    ver: async () => {
      try {
        await new TwitterApi({ appKey: env.X_API_KEY!, appSecret: env.X_API_SECRET!, accessToken: env.X_ACCESS_TOKEN!, accessSecret: env.X_ACCESS_TOKEN_SECRET! }).v2.me()
        return ['✅', '']
      } catch (err) {
        const codigo = (err as { code?: number }).code
        return codigo === 402 ? ['⚠️', 'chave aceite, mas sem créditos no X (erro 402)'] : ['❌', `recusada (${codigo ?? 'erro de rede'})`]
      }
    },
  },
  {
    nome: 'Agendador → GitHub', chaves: ['GH_ACTIONS_PAT'],
    ver: async () => {
      const r = await pedir('https://api.github.com/repos/superverde/performance-runnig/actions/workflows', { Authorization: `Bearer ${env.GH_ACTIONS_PAT}`, 'User-Agent': 'verificar-chaves' })
      const fim = r.res.headers.get('github-authentication-token-expiration')
      return r.ok ? ['✅', fim ? `expira a ${fim.slice(0, 10)}` : 'não expira'] : ['❌', `recusada (HTTP ${r.status})`]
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
  { nome: 'Lista de subscritores (administração)', chaves: ['ADMIN_SECRET'], ver: async () => ['✅', 'definida'] },
]

async function main() {
  const linhas: string[] = []
  let falhas = 0
  for (const v of VERIFICACOES) {
    const faltam = v.chaves.filter((c) => !env[c])
    const [estado, nota] = faltam.length
      ? (['❌', `por definir: ${faltam.join(', ')}`] as Resultado)
      : await v.ver().catch((err): Resultado => ['❌', err instanceof Error ? err.name : 'erro'])
    if (estado === '❌') falhas++
    linhas.push(`| ${estado} | ${v.nome} | ${nota} |`)
    console.log(linhas[linhas.length - 1])
  }
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `### Chaves\n\n| | Serviço | Nota |\n|---|---|---|\n${linhas.join('\n')}\n`)
  console.log(falhas ? `${falhas} por resolver.` : 'Todas as chaves funcionam.')
}
main()
