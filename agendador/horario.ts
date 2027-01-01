/**
 * Que tarefas estão marcadas para um dado minuto. A lista está em horario.json,
 * no formato dos crons da Vercel: UTC, salvo as que indicam `fuso`.
 * scripts/testar-agendador.ts confirma que nada dos crons antigos da Vercel (crons-da-vercel.json) ficou de fora.
 */
import horario from './horario.json'

export interface Tarefa {
  cron: string
  /** Rota app/api/cron/* a correr pelo workflow tarefas-agendadas.yml. */
  rota?: string
  /** Ou um workflow inteiro. */
  workflow?: string
  fuso?: string
  substitui?: string
}

export const TAREFAS: Tarefa[] = horario

const DIAS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function campoCoincide(campo: string, valor: number): boolean {
  return campo.split(',').some((parte) => {
    if (parte === '*') return true
    const [de, ate = de] = parte.split('-').map(Number)
    return valor >= de && valor <= ate
  })
}

const formatadores = new Map<string, Intl.DateTimeFormat>()

/** Minuto, hora, dia, mês e dia da semana (a ordem dos campos de um cron). */
function valoresDoInstante(instante: Date, fuso: string): number[] {
  if (fuso === 'UTC') {
    return [instante.getUTCMinutes(), instante.getUTCHours(), instante.getUTCDate(), instante.getUTCMonth() + 1, instante.getUTCDay()]
  }
  let f = formatadores.get(fuso)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: fuso, hourCycle: 'h23', minute: 'numeric', hour: 'numeric', day: 'numeric', month: 'numeric', weekday: 'short',
    })
    formatadores.set(fuso, f)
  }
  const p = Object.fromEntries(f.formatToParts(instante).map((x) => [x.type, x.value]))
  return [Number(p.minute), Number(p.hour), Number(p.day), Number(p.month), DIAS.indexOf(p.weekday)]
}

export function coincide(cron: string, instante: Date, fuso = 'UTC'): boolean {
  const campos = cron.split(' ')
  // O minuto é igual em UTC e em Lisboa: evita contas de fuso na maior parte dos minutos.
  if (!campoCoincide(campos[0], instante.getUTCMinutes())) return false
  const valores = valoresDoInstante(instante, fuso)
  return campos.every((campo, i) => campoCoincide(campo, valores[i]))
}

export function tarefasDoMinuto(instante: Date): Tarefa[] {
  return TAREFAS.filter((t) => coincide(t.cron, instante, t.fuso))
}
