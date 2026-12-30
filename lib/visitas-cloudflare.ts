/**
 * Visitas do dia lidas da Cloudflare Web Analytics (sem cookies), para o
 * relatório diário depois de o site sair da Vercel.
 *
 * Requer CLOUDFLARE_ANALYTICS_TOKEN (permissão Account Analytics: Read) e
 * CLOUDFLARE_ACCOUNT_ID. «Visitas» são entradas no site vindas de fora; não são
 * pessoas diferentes, por isso não se comparam com os visitantes da Vercel.
 */
export interface VisitasDia {
  pageviews: number
  visits: number
  topPages: { path: string; views: number }[]
}

const SITE = 'www.performancerunning.pt'

const CONSULTA = `query ($conta: string, $filtro: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject) {
  viewer { accounts(filter: { accountTag: $conta }) {
    total: rumPageloadEventsAdaptiveGroups(limit: 1, filter: $filtro) { count sum { visits } }
    paginas: rumPageloadEventsAdaptiveGroups(limit: 5, filter: $filtro, orderBy: [count_DESC]) { count dimensions { requestPath } }
  } }
}`

export function visitasCloudflareConfiguradas(): boolean {
  return !!process.env.CLOUDFLARE_ANALYTICS_TOKEN && !!process.env.CLOUDFLARE_ACCOUNT_ID
}

export async function lerVisitasCloudflare(dia: string): Promise<VisitasDia | null> {
  try {
    const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
      method: 'POST',
      cache: 'no-store',
      headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_ANALYTICS_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: CONSULTA,
        variables: { conta: process.env.CLOUDFLARE_ACCOUNT_ID, filtro: { AND: [{ date: dia }, { requestHost: SITE }, { bot: 0 }] } },
      }),
    })
    const d = await res.json()
    const conta = d.data?.viewer?.accounts?.[0]
    if (!res.ok || d.errors?.length || !conta) throw new Error(d.errors?.[0]?.message ?? `HTTP ${res.status}`)
    return {
      pageviews: conta.total[0]?.count ?? 0,
      visits: conta.total[0]?.sum?.visits ?? 0,
      topPages: conta.paginas.map((p: { count: number; dimensions: { requestPath: string } }) => ({ path: p.dimensions.requestPath, views: p.count })),
    }
  } catch (err) {
    console.error(`[visitas-cloudflare] ${err instanceof Error ? err.message : 'erro desconhecido'}`)
    return null
  }
}
