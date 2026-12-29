/**
 * Divide o HTML de um artigo em blocos de texto traduzíveis e volta a montá-lo.
 *
 * As etiquetas de linha (negrito, ligações…) seguem para o tradutor como
 * marcadores numerados ⟦1⟧ e só as etiquetas ORIGINAIS voltam ao HTML. O texto
 * que vem do tradutor é sempre escapado: nunca pode injetar HTML na página.
 * Usado no build (scripts/gerar-traducao.ts), na função da Cloudflare e no
 * browser, para que os três dividam o artigo exatamente da mesma forma.
 */
const DE_LINHA = /^<\/?(?:a|strong|b|em|i|code|sup|sub|span|small|br)\b/i
const TEM_PALAVRA = new RegExp('\\p{L}{2}', 'u')
// Partes pequenas chegam mais depressa ao leitor. Cada texto conta um pouco a
// mais, porque as células de tabela gastam quase tanto no identificador.
const MAX_PARTE = 900
const CUSTO_POR_TEXTO = 12

export interface Bloco {
  /** Texto com marcadores, pronto a traduzir. */
  texto: string
  /** Etiquetas originais; o marcador ⟦n⟧ é etiquetas[n - 1]. */
  etiquetas: string[]
}

type Pedaco = string | Bloco

export const descodificar = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')

const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Separa o HTML em partes fixas (string) e blocos a traduzir. */
export function segmentar(html: string): Pedaco[] {
  const pedacos: Pedaco[] = []
  let atual: string[] = []
  let referencias = false

  const fechar = () => {
    if (atual.length === 0) return
    const bruto = atual.join('')
    const texto = atual.filter((x) => !x.startsWith('<')).join('')
    if (/^\s*Refer[êe]ncias/i.test(texto)) referencias = true
    // Citações científicas ficam como estão; o mesmo para números soltos.
    if (referencias || !TEM_PALAVRA.test(descodificar(texto))) {
      pedacos.push(bruto)
    } else {
      const etiquetas: string[] = []
      const t = atual
        .map((x) => (x.startsWith('<') ? `⟦${etiquetas.push(x)}⟧` : descodificar(x)))
        .join('')
        .replace(/\s+/g, ' ')
        .trim()
      pedacos.push({ texto: t, etiquetas })
    }
    atual = []
  }

  for (const token of html.match(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g) ?? []) {
    if (token.startsWith('<') && !DE_LINHA.test(token)) {
      fechar()
      pedacos.push(token)
    } else {
      atual.push(token)
    }
  }
  fechar()
  return pedacos
}

export const blocosDe = (pedacos: Pedaco[]): Bloco[] => pedacos.filter((p): p is Bloco => typeof p !== 'string')

/** Agrupa os textos em partes pequenas: cada uma é um pedido à tradução. */
export function agrupar(textos: string[], maximo = MAX_PARTE): string[][] {
  const partes: string[][] = []
  let atual: string[] = []
  let n = 0
  for (const t of textos) {
    if (atual.length > 0 && n + t.length + CUSTO_POR_TEXTO > maximo) {
      partes.push(atual)
      atual = []
      n = 0
    }
    atual.push(t)
    n += t.length + CUSTO_POR_TEXTO
  }
  if (atual.length > 0) partes.push(atual)
  return partes
}

/** Tira os ⟦ ⟧ que o tradutor às vezes põe à volta de palavras (ex.: ⟦RM⟧). */
export const limparMarcadores = (s: string) => s.replace(/⟦\d+⟧|[⟦⟧]/g, (m) => (m.length > 1 ? m : ''))

/** Verdadeiro se os marcadores do original estão todos na tradução, uma vez cada. */
export function mantemMarcadores(original: string, traduzido: string, mesmaOrdem = false): boolean {
  const lista = (s: string) => {
    const m: string[] = s.match(/⟦\d+⟧/g) ?? []
    return (mesmaOrdem ? m : m.sort()).join()
  }
  return lista(original) === lista(traduzido)
}

/** Repõe as etiquetas originais; se os marcadores não baterem certo, só texto. */
function montarBloco(bloco: Bloco, traduzido: string): string {
  const pilha: string[] = []
  const vistos = new Set<number>()
  let valido = true
  const html = limparMarcadores(traduzido)
    .split(/(⟦\d+⟧)/)
    .map((x) => {
      const m = x.match(/^⟦(\d+)⟧$/)
      if (!m) return escapar(x)
      const n = Number(m[1])
      const tag = bloco.etiquetas[n - 1]
      if (!tag || vistos.has(n)) {
        valido = false
        return ''
      }
      vistos.add(n)
      const nome = tag.match(/^<\/?([a-z0-9]+)/i)?.[1].toLowerCase()
      if (nome === 'br') return tag
      if (tag.startsWith('</')) {
        if (pilha.pop() !== nome) valido = false
      } else {
        pilha.push(nome ?? '')
      }
      return tag
    })
    .join('')
  if (valido && pilha.length === 0 && vistos.size === bloco.etiquetas.length) return html
  return escapar(traduzido.replace(/⟦\d+⟧|[⟦⟧]/g, ''))
}

export function montar(pedacos: Pedaco[], traducoes: string[]): string {
  let i = 0
  return pedacos.map((p) => (typeof p === 'string' ? p : montarBloco(p, traducoes[i++] ?? p.texto))).join('')
}

export interface Pergunta {
  q: string
  a: string
}

/** Todos os textos de um artigo, por ordem: título, resumo, corpo e perguntas frequentes. */
export function textosDoArtigo(titulo: string, resumo: string, html: string, perguntas: Pergunta[] = []): string[] {
  return [titulo, resumo, ...blocosDe(segmentar(html)).map((b) => b.texto), ...perguntas.flatMap((f) => [f.q, f.a])]
}
