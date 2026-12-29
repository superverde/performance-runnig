/**
 * Regras partilhadas da tradução das páginas (tudo menos o corpo dos artigos).
 *
 * Um «bloco» é a frase completa de um elemento, mesmo que tenha negritos ou
 * ligações lá dentro: cada mudança de etiqueta passa a um separador ⟦n⟧ e a
 * tradução tem de trazer os mesmos separadores, pela mesma ordem. Assim o
 * tradutor vê frases inteiras e o browser só troca texto, nunca HTML.
 * O build (scripts/gerar-traducao.ts) e o browser (TraduzirPagina.tsx) usam
 * este mesmo código, para que as chaves sejam sempre iguais.
 */

/** Árvore mínima: serve para o DOM e para o HTML lido no build. */
export interface No<T> {
  texto?: string
  etiqueta?: string
  /** Elemento a saltar (data-traducao="nao", scripts, ícones…). */
  saltar?: boolean
  filhos: No<T>[]
  origem: T
}

const DE_LINHA = new Set(['a', 'strong', 'b', 'em', 'i', 'span', 'small', 'sup', 'sub', 'code', 'br', 'svg', 'img', 'label', 'time', 'u', 'mark'])
const TEM_PALAVRA = new RegExp('\\p{L}{2}', 'u')

export interface Bloco<T> {
  chave: string
  /** Nós de texto de cada segmento, pela ordem da chave. */
  segmentos: T[][]
}

const soDeLinha = <T,>(n: No<T>): boolean => n.texto !== undefined || (DE_LINHA.has(n.etiqueta ?? '') && n.filhos.every(soDeLinha))
const limpar = (s: string) => s.replace(/\s+/g, ' ')

/** Junta os textos de um elemento num bloco com separadores. */
function criarBloco<T>(nos: No<T>[]): Bloco<T> | null {
  const segmentos: { texto: string; nos: T[] }[] = []
  let novo = true
  const percorrer = (n: No<T>) => {
    if (n.texto !== undefined) {
      // Espaços entre etiquetas não criam um segmento novo.
      if (novo && !n.texto.trim()) return
      if (novo) segmentos.push({ texto: '', nos: [] })
      novo = false
      const s = segmentos[segmentos.length - 1]
      s.texto += n.texto
      s.nos.push(n.origem)
      return
    }
    novo = true
    if (!n.saltar) n.filhos.forEach(percorrer)
    novo = true
  }
  nos.forEach(percorrer)
  const chave = limpar(segmentos.map((s, i) => (i ? `⟦${i}⟧` : '') + s.texto).join('')).trim()
  return TEM_PALAVRA.test(chave) ? { chave, segmentos: segmentos.map((s) => s.nos) } : null
}

export function blocosDaArvore<T>(raiz: No<T>): Bloco<T>[] {
  const blocos: Bloco<T>[] = []
  const juntar = (nos: No<T>[]) => {
    const b = criarBloco(nos)
    if (b) blocos.push(b)
  }
  const visitar = (n: No<T>) => {
    if (n.saltar || n.texto !== undefined) return
    const temTexto = n.filhos.some((f) => f.texto !== undefined && f.texto.trim())
    if (temTexto && n.filhos.every(soDeLinha)) return juntar(n.filhos)
    // Texto solto ao lado de blocos: cada sequência de textos seguidos conta.
    let seguidos: No<T>[] = []
    for (const f of n.filhos) {
      if (f.texto !== undefined) {
        seguidos.push(f)
        continue
      }
      juntar(seguidos)
      seguidos = []
      visitar(f)
    }
    juntar(seguidos)
  }
  visitar(raiz)
  return blocos
}

/** Tradução dividida pelos segmentos; null se os separadores não baterem certo. */
export function dividir(traducao: string, segmentos: number): string[] | null {
  const partes = traducao.split(/\s?⟦(\d+)⟧/)
  // partes = texto, "1", texto, "2", texto…
  for (let i = 1; i < partes.length; i += 2) if (Number(partes[i]) !== (i + 1) / 2) return null
  const textos = partes.filter((_, i) => i % 2 === 0)
  if (textos.length !== segmentos) return null
  // O espaço antes do separador fica no fim do segmento anterior.
  const espacos = Array.from(traducao.matchAll(/(\s?)⟦\d+⟧/g)).map((m) => m[1])
  return textos.map((t, i) => t + (espacos[i] ?? ''))
}

const NUMERO = /\d+(?:[.,:]\d+)*/g

/** «584 artigos» → modelo «{0} artigos» + valores; null se houver repetidos. */
function modelo(s: string): { m: string; valores: string[] } | null {
  const semMarcas = s.split(/(⟦\d+⟧)/)
  const valores: string[] = []
  const m = semMarcas
    .map((x) => (/^⟦\d+⟧$/.test(x) ? x : x.replace(NUMERO, (v) => `{${valores.push(v) - 1}}`)))
    .join('')
  return valores.length > 0 && new Set(valores).size === valores.length ? { m, valores } : null
}

/**
 * Procura uma tradução; se só os números mudaram (datas, contagens, tempos de
 * leitura), aproveita a mesma frase com os números novos.
 */
export function criarProcura(dicionario: Record<string, string>): (chave: string) => string | null {
  const modelos = new Map<string, string>()
  for (const [pt, tr] of Object.entries(dicionario)) {
    const a = modelo(pt)
    if (!a) continue
    // Os números podem trocar de ordem, e em chinês o mês também é um número:
    // esse fica como está. Cada número do original tem de aparecer uma só vez.
    const usados: number[] = []
    const m = tr
      .split(/(⟦\d+⟧)/)
      .map((x) => (/^⟦\d+⟧$/.test(x) ? x : x.replace(NUMERO, (v) => {
        const i = a.valores.indexOf(v)
        if (i < 0) return v
        usados.push(i)
        return `{${i}}`
      })))
      .join('')
    if (usados.length === a.valores.length && new Set(usados).size === usados.length) modelos.set(a.m, m)
  }
  return (chave) => {
    if (Object.hasOwn(dicionario, chave)) return dicionario[chave]
    const a = chave.match(/\d/) ? modeloSolto(chave) : null
    const t = a && modelos.get(a.m)
    return t ? t.replace(/\{(\d+)\}/g, (_, i) => a.valores[Number(i)]) : null
  }
}

/** Como modelo(), mas aceita números repetidos (só para procurar). */
function modeloSolto(s: string) {
  const valores: string[] = []
  const m = s
    .split(/(⟦\d+⟧)/)
    .map((x) => (/^⟦\d+⟧$/.test(x) ? x : x.replace(NUMERO, (v) => `{${valores.push(v) - 1}}`)))
    .join('')
  return { m, valores }
}

export const ATRIBUTOS = ['placeholder', 'aria-label', 'title', 'alt'] as const
export const ehTexto = (s: string) => TEM_PALAVRA.test(s)
export const chaveDeAtributo = (s: string) => limpar(s).trim()
