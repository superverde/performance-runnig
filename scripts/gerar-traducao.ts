/**
 * Gera out/traducao/<slug>.json: os textos de cada artigo, já divididos em
 * partes, para a função /api/traduzir só traduzir conteúdo do próprio site
 * (e não texto livre, que qualquer pessoa podia usar para gastar a quota).
 */
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { getAllArticles, getArticleBySlug } from '../lib/articles'
import { agrupar, textosDoArtigo } from '../lib/traducao'

async function main() {
  mkdirSync('out/traducao', { recursive: true })
  let n = 0
  for (const { slug } of getAllArticles()) {
    const a = await getArticleBySlug(slug)
    if (!a) continue
    const partes = agrupar(textosDoArtigo(a.title, a.excerpt, a.content))
    const versao = createHash('sha256').update(JSON.stringify(partes)).digest('hex').slice(0, 12)
    writeFileSync(`out/traducao/${slug}.json`, JSON.stringify({ versao, partes }))
    n++
  }
  console.log(`[traducao] ${n} artigos preparados`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
