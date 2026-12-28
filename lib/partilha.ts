/**
 * Links partilháveis das calculadoras (/ferramentas).
 * ------------------------------------------------------------------
 * Os valores vão no fragmento do URL (#c=vdot&d=10000&t=2700), e não na query:
 *  - o browser nunca envia o fragmento ao servidor, por isso a idade e a
 *    frequência cardíaca de quem usa a calculadora não ficam em registos;
 *  - não cria páginas duplicadas para o Google (o canonical não muda).
 *
 * Tudo o que se lê daqui vem de um link que qualquer pessoa pode editar: cada
 * calculadora lê só as chaves que conhece, com intervalos validados.
 */

export type Parametros = Record<string, string | number>

/** Lê os valores partilhados no URL atual. Vazio quando não há nenhum. */
export function lerPartilha(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams()
  return new URLSearchParams(window.location.hash.replace(/^#/, ''))
}

/** Número inteiro dentro de [min, max], ou null se faltar ou for inválido. */
export function lerInteiro(p: URLSearchParams, chave: string, min: number, max: number): number | null {
  const bruto = p.get(chave)
  if (!bruto || !/^\d{1,6}$/.test(bruto)) return null
  const n = Number(bruto)
  return n >= min && n <= max ? n : null
}

/** Valor que pertence a uma lista fechada, ou null. */
export function lerOpcao<T extends string>(p: URLSearchParams, chave: string, opcoes: readonly T[]): T | null {
  const bruto = p.get(chave)
  return opcoes.find((o) => o === bruto) ?? null
}

/** Link absoluto para a calculadora atual com os valores preenchidos. */
export function criarLink(parametros: Parametros): string {
  const p = new URLSearchParams()
  for (const [chave, valor] of Object.entries(parametros)) p.set(chave, String(valor))
  return `${window.location.origin}${window.location.pathname}#${p.toString()}`
}

/** Separa segundos em horas, minutos e segundos, como texto para os campos. */
export function partirTempo(totalSeg: number): { h: string; m: string; s: string } {
  return {
    h: String(Math.floor(totalSeg / 3600)),
    m: String(Math.floor((totalSeg % 3600) / 60)),
    s: String(totalSeg % 60),
  }
}
