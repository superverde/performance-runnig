/**
 * Ensaia todas as tarefas de agendador/horario.json em simulação e confirma que
 * cada uma chega ao fim e tenta exatamente as publicações esperadas.
 * Uso: npx tsx scripts/ensaiar-tarefas.ts
 */
import { spawnSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { TAREFAS } from '../agendador/horario'

/** Destinos que têm de receber um pedido em cada tarefa ([] = não publica nada). */
const ESPERADO: Record<string, string[]> = {
  '/api/cron/meta-token': [],
  '/api/cron/threads-refresh': [],
  '/api/cron/daily-report': ['api.resend.com/emails'],
  '/api/cron/weekly-newsletter': ['api.resend.com/emails'],
  '/api/cron/midday-tip': ['page_id/feed', 'ig_account_id/media_publish'],
  pinterest: ['api.pinterest.com/v5/pins'],
  facebook: ['page_id/'],
  instagram: ['ig_account_id/media_publish'],
  threads: ['user_id/threads_publish'],
}

interface Resumo { publicacoes: { destino: string; imagens: string[] }[]; problemas: string[] }

const rotas = Array.from(new Set(TAREFAS.flatMap((t) => (t.rota ? [t.rota] : []))))
// Fora de novembro a campanha não publica: ensaia-se também um dia dela.
const comData = rotas.map((r) => (r.includes('black-friday') ? `${r}&data=2026-11-23` : r))
const linhas: string[] = []
let falhas = 0

for (const rota of comData) {
  const r = spawnSync('npx', ['tsx', '--tsconfig', 'scripts/tsconfig.json', 'scripts/run-route.ts', '--simular', rota], { encoding: 'utf8', timeout: 240_000 })
  const resumo: Resumo | null = JSON.parse(r.stdout.match(/^\[simulacao\] (.*)$/m)?.[1] ?? 'null')
  const url = new URL(rota, 'https://x')
  const rede = url.searchParams.get('platform') ?? (url.pathname.includes('pinterest') ? 'pinterest' : url.pathname)
  const erros = [...(resumo?.problemas ?? ['não chegou ao fim'])]
  if (r.status !== 0) erros.push(`código ${r.status}`)
  if (/"success":false/.test(r.stdout)) erros.push('a rota deu a publicação como falhada')
  const destinos = resumo?.publicacoes.map((p) => p.destino) ?? []
  for (const d of ESPERADO[rede] ?? [`(sem regra para ${rede})`]) if (!destinos.some((x) => x.includes(d))) erros.push(`não tentou ${d}`)
  if (destinos.some((x) => x.includes('api.x.com'))) erros.push('tentou publicar no X')
  if (ESPERADO[rede]?.length === 0 && destinos.length) erros.push(`publicou sem dever: ${destinos}`)
  if (erros.length) {
    falhas++
    console.error(r.stdout.slice(-3000), r.stderr.slice(-2000))
  }
  linhas.push(`| ${erros.length ? '❌' : '✅'} | \`${rota}\` | ${destinos.length} | ${erros.join('; ')} |`)
  console.log(linhas.at(-1))
}

const texto = `### Ensaio das tarefas automáticas (nada foi publicado)\n\n| | Tarefa | Pedidos simulados | Problemas |\n|---|---|---|---|\n${linhas.join('\n')}\n`
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, texto)
console.log(`${comData.length - falhas} de ${comData.length} tarefas passaram.`)
process.exit(falhas ? 1 : 0)
