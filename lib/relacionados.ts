import { getAllArticles, type ArticleMeta } from '@/lib/articles'

/**
 * Artigos relacionados por tema.
 *
 * Antes, cada artigo mostrava os 3 mais recentes da categoria. Os artigos mais
 * antigos ficavam sem nenhuma ligação a partir de outras páginas e o Google
 * deixava de os visitar (Search Console, 2026-12-28: 60 de 600 sem ligações).
 *
 * Aqui cada artigo liga aos mais parecidos (palavras-chave, título, resumo e
 * categoria) e, numa segunda passagem, os que recebem poucas ligações entram
 * nas listas dos artigos mais próximos do seu tema.
 */

/** Ligações escolhidas só por semelhança. */
const POR_SEMELHANCA = 4
/** Máximo de ligações na página, incluindo as da segunda passagem. */
const MAXIMO = 8
/** Ligações que cada artigo deve receber de outros artigos. */
const MINIMO_RECEBIDAS = 3

const PALAVRAS_VAZIAS = new Set(
  (
    'para com sem dos das que como mais uma nos nas por entre seu sua teu tua pelo pela isto esta este ' +
    'quando qual quais onde porque ser sao faz fazer deve devem antes depois durante sobre cada muito ' +
    'nao sim tem ter vale pena guia melhor melhores completo ciencia evidencia diz mostra ' +
    'corrida correr corredor corredores running atletas'
  ).split(' '),
)

function palavras(texto: string): string[] {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((p) => p.length > 2 && !PALAVRAS_VAZIAS.has(p))
    .map((p) => (p.length > 4 ? p.replace(/s$/, '') : p))
}

/** Peso de cada palavra no artigo, conforme o sítio onde aparece. */
function pesos(a: ArticleMeta): Map<string, number> {
  const mapa = new Map<string, number>()
  const juntar = (texto: string, peso: number) => {
    for (const p of palavras(texto)) mapa.set(p, Math.max(mapa.get(p) ?? 0, peso))
  }
  juntar(a.excerpt, 1)
  juntar((a.keywords ?? []).join(' '), 2)
  juntar(a.title, 3)
  juntar(a.keyword ?? '', 3)
  return mapa
}

function calcular(artigos: ArticleMeta[]): Map<string, ArticleMeta[]> {
  const n = artigos.length
  const vetores = artigos.map(pesos)

  // Palavras raras aproximam mais dois artigos do que palavras comuns (TF-IDF).
  const frequencia = new Map<string, number>()
  vetores.forEach((v) => v.forEach((_, p) => frequencia.set(p, (frequencia.get(p) ?? 0) + 1)))
  vetores.forEach((v) => {
    let soma = 0
    v.forEach((peso, p) => {
      const valor = peso * Math.log(n / (frequencia.get(p) ?? 1))
      v.set(p, valor)
      soma += valor * valor
    })
    const norma = Math.sqrt(soma) || 1
    v.forEach((valor, p) => v.set(p, valor / norma))
  })

  // Para cada artigo, os restantes por ordem de semelhança. Em caso de empate
  // mantém-se a ordem de entrada (mais recentes primeiro).
  const ordem = artigos.map((a, i) => {
    const pontos = artigos.map((b, j) => {
      let s = a.category === b.category ? 0.05 : 0
      vetores[i].forEach((valor, p) => {
        s += valor * (vetores[j].get(p) ?? 0)
      })
      return { j, s }
    })
    return pontos
      .filter(({ j }) => j !== i)
      .sort((x, y) => y.s - x.s || x.j - y.j)
      .map(({ j }) => j)
  })

  const listas = ordem.map((o) => o.slice(0, POR_SEMELHANCA))
  const recebidas = new Array<number>(n).fill(0)
  listas.forEach((l) => l.forEach((j) => recebidas[j]++))

  ordem.forEach((vizinhos, i) => {
    for (const j of vizinhos) {
      if (recebidas[i] >= MINIMO_RECEBIDAS) break
      if (listas[j].length >= MAXIMO || listas[j].includes(i)) continue
      listas[j].push(i)
      recebidas[i]++
    }
  })

  return new Map(artigos.map((a, i) => [a.slug, listas[i].map((j) => artigos[j])]))
}

// getAllArticles devolve a mesma lista enquanto a cache dela for válida, por
// isso o cálculo só se repete quando os artigos são lidos de novo.
let cache: { artigos: ArticleMeta[]; mapa: Map<string, ArticleMeta[]> } | null = null

export function getRelacionados(slug: string): ArticleMeta[] {
  const artigos = getAllArticles()
  if (cache?.artigos !== artigos) cache = { artigos, mapa: calcular(artigos) }
  return cache.mapa.get(slug) ?? []
}
