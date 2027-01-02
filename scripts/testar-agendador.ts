/**
 * Confirma que o agendador da Cloudflare cobre tudo o que a Vercel corre.
 * Percorre um ano minuto a minuto e compara a hora de cada tarefa com a do
 * vercel.json. Uso: npx tsx scripts/testar-agendador.ts
 */
import { readFileSync } from 'node:fs'
import { TAREFAS, coincide, tarefasDoMinuto } from '../agendador/horario'

const vercel: { path: string; schedule: string }[] = JSON.parse(readFileSync('agendador/crons-da-vercel.json', 'utf8'))
// ensure-articles tem dois crons na Vercel, um por estação; aqui é um, na hora de Lisboa.
// O X ficou de fora: a API é paga e o Pedro decidiu não pagar (30/12/2026).
// Os pins diários estão parados: a app do Pinterest só tem acesso Trial, que não pode criar pins em produção
// (403, código 29). Com o acesso Standard: desligar o RSS no Pinterest (ver app/feed-pinterest.xml/route.ts),
// repor pinterest-manha (0 8), pinterest-tarde (0 13) e pinterest-noite (0 18) em horario.json e tirar este filtro.
const daVercel = vercel.filter(
  (c) => c.path !== '/api/cron/ensure-articles' && !c.path.endsWith('platform=x') && !c.path.startsWith('/api/cron/pinterest-'),
)

const erros: string[] = []
const artigos: Record<string, number> = {}
let disparos = 0
const inicio = Date.UTC(2026, 11, 30)
for (let m = 0; m < 366 * 1440; m++) {
  const t = new Date(inicio + m * 60_000)
  const aqui = tarefasDoMinuto(t)
  const esperadas = daVercel.filter((c) => coincide(c.schedule, t)).map((c) => c.path).sort()
  const rotas = aqui.flatMap((x) => (x.rota ? [x.rota] : [])).sort()
  if (esperadas.join() !== rotas.join()) erros.push(`${t.toISOString()}: Vercel [${esperadas}] / Cloudflare [${rotas}]`)
  if (aqui.some((x) => x.workflow === 'daily-articles.yml')) {
    const dia = t.toISOString().slice(0, 10)
    artigos[dia] = (artigos[dia] ?? 0) + 1
    const hora = t.toLocaleTimeString('pt-PT', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' })
    if (hora !== '04:12') erros.push(`artigos às ${hora} em ${dia}`)
  }
  disparos += aqui.length
}
if (Object.values(artigos).some((n) => n !== 1) || Object.keys(artigos).length !== 366) erros.push('artigos: não corre exatamente uma vez por dia')

if (erros.length) {
  console.error(erros.slice(0, 20).join('\n'))
  process.exit(1)
}
console.log(`Agendador igual aos crons antigos da Vercel durante 366 dias: ${TAREFAS.length} entradas, ${disparos} disparos.`)
