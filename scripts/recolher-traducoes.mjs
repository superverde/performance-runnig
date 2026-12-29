#!/usr/bin/env node
/**
 * Junta aos dicionários (traducoes/<língua>.json) a tradução dos textos das
 * páginas que ainda não a têm. Corre no GitHub depois de publicar: pede ao
 * próprio site, que só traduz textos seus, e grava o resultado no repositório,
 * onde pode ser revisto e corrigido à mão. O que lá está nunca é substituído.
 *
 *   node scripts/recolher-traducoes.mjs https://performancerunning-teste.pages.dev
 */
import { readFileSync, writeFileSync } from 'node:fs'

const SITE = process.argv[2]
const LINGUAS = ['en', 'es', 'fr', 'de', 'zh']
const EM_PARALELO = 8
const MAX_ERROS = 12 // quota do dia gasta: o resto fica para a próxima
const PRAZO = Date.now() + 25 * 60_000

const lista = await fetch(`${SITE}/traducao/paginas-novas.json`).then((r) => r.json())
const dics = Object.fromEntries(LINGUAS.map((l) => [l, JSON.parse(readFileSync(`traducoes/${l}.json`, 'utf8'))]))
// Uma parte em todas as línguas antes da seguinte: se parar a meio, param todas no mesmo sítio.
const pedidos = lista.partes
  .flatMap((textos, p) => LINGUAS.map((l) => ({ textos, p, l })))
  .filter(({ textos, l }) => textos.some((t) => !Object.hasOwn(dics[l], t)))

let feitos = 0
let erros = 0
let falhas = 0
async function trabalhar() {
  for (let x = pedidos.shift(); x && erros < MAX_ERROS && Date.now() < PRAZO; x = pedidos.shift()) {
    const { textos, p, l } = x
    try {
      const r = await fetch(`${SITE}/api/traduzir/paginas-novas?l=${l}&p=${p}&m=@cf/google/gemma-4-26b-a4b-it`, { signal: AbortSignal.timeout(180_000) })
      if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`)
      const { traducoes, falhas: semTraducao = [] } = await r.json()
      if (traducoes.length !== textos.length) throw new Error('a lista mudou a meio')
      traducoes.forEach((t, i) => {
        if (!semTraducao.includes(i) && !Object.hasOwn(dics[l], textos[i])) dics[l][textos[i]] = t
      })
      falhas += semTraducao.length
      feitos++
      erros = 0
    } catch (e) {
      erros++
      console.log(`parte ${p} (${l}): ${e.message}`)
    }
  }
}
const total = pedidos.length
await Promise.all(Array.from({ length: EM_PARALELO }, trabalhar))
for (const l of LINGUAS) {
  const ordenado = Object.fromEntries(Object.entries(dics[l]).sort(([a], [b]) => (a < b ? -1 : 1)))
  writeFileSync(`traducoes/${l}.json`, JSON.stringify(ordenado, null, 0).replace(/","/g, '",\n"') + '\n')
}
console.log(`${feitos} de ${total} partes; ${falhas} linhas sem tradução válida`)
