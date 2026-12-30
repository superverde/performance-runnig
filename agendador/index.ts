/**
 * Agendador (Cloudflare Worker). Acorda a cada minuto, vê o que está marcado em
 * horario.json e lança o workflow correspondente no GitHub. O agendador do
 * próprio GitHub atrasa horas; o disparo pela API arranca em segundos.
 *
 * Não publica nada nem conhece as chaves das redes: só tem GH_ACTIONS_PAT, que
 * dá acesso aos workflows deste repositório.
 */
import { tarefasDoMinuto, type Tarefa } from './horario'

interface Env {
  GH_ACTIONS_PAT: string
  REPOSITORIO: string
  RAMO: string
  /** «sim» no agendador de ensaio: lança só rotas (que fora do main correm em simulação), nunca workflows inteiros. */
  SO_ROTAS?: string
  /** Só nos testes: servidor que faz de GitHub. */
  API?: string
}

async function lancar(t: Tarefa, env: Env): Promise<void> {
  const workflow = t.workflow ?? 'tarefas-agendadas.yml'
  const nome = t.rota ?? workflow
  let erro = ''
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    if (tentativa) await new Promise((r) => setTimeout(r, 2000 * tentativa))
    try {
      const res = await fetch(`${env.API ?? 'https://api.github.com'}/repos/${env.REPOSITORIO}/actions/workflows/${workflow}/dispatches`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.GH_ACTIONS_PAT}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
          'User-Agent': 'performancerunning-agendador',
        },
        body: JSON.stringify({ ref: env.RAMO, ...(t.rota ? { inputs: { rota: t.rota } } : {}) }),
        // Sem resposta não se repete: o GitHub pode já ter aceitado o pedido.
        signal: AbortSignal.timeout(20_000),
      })
      if (res.ok) {
        console.log(`[agendador] lançado: ${nome}`)
        return
      }
      erro = `HTTP ${res.status}`
      if (res.status < 500 && res.status !== 429) break
    } catch (err) {
      erro = err instanceof Error ? err.name : 'erro de rede'
      break
    }
  }
  throw new Error(`${nome}: ${erro}`)
}

export default {
  async scheduled(evento, env) {
    const tarefas = tarefasDoMinuto(new Date(evento.scheduledTime)).filter((t) => t.rota || env.SO_ROTAS !== 'sim')
    const resultados = await Promise.allSettled(tarefas.map((t) => lancar(t, env)))
    const falhas = resultados.flatMap((r) => (r.status === 'rejected' ? [String(r.reason)] : []))
    // O erro fica visível em Workers → performancerunning-agendador → Cron events.
    if (falhas.length) throw new Error(`[agendador] falhou: ${falhas.join('; ')}`)
  },
} satisfies ExportedHandler<Env>
