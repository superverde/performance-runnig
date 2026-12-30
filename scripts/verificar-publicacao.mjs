#!/usr/bin/env node
/**
 * Confere uma publicação na Cloudflare, só com leituras: páginas, endereços
 * antigos, imagens e funções. Uso: node scripts/verificar-publicacao.mjs <url> [teste]
 */
const [base, modo] = process.argv.slice(2)
const teste = modo === 'teste'
const pagina = (r) => r.status === 200 && r.tipo.startsWith('text/html')
const vaiPara = (destino) => (r) => [301, 302].includes(r.status) && (r.destino ?? '').endsWith(destino)

const feed = await (await fetch(`${base}/feed-pinterest.xml`)).text()
const imagemDoFeed = feed.match(/\/api\/pinterest-pin-image\?slug=[^"&]+/)?.[0] ?? '/falta-imagem-no-feed'

const VERIFICACOES = [
  ['/', pagina],
  ['/blog', pagina],
  ['/clubes', pagina],
  ['/equipamento', pagina],
  ['/consulta', pagina],
  ['/blog/plano-maratona-sub-3h30', pagina],
  ['/sitemap.xml', (r) => r.status === 200 && r.corpo.includes('/blog/')],
  ['/nao-existe-mesmo', (r) => r.status === 404],
  ['/reviews', vaiPara('/consulta')],
  ['/api/grupos-posts', (r) => r.status === 200 && r.tipo.includes('json')],
  ['/api/newsletter/count', (r) => r.status === 200 && Number.isInteger(JSON.parse(r.corpo).count) && (teste || JSON.parse(r.corpo).count > 0)],
  [imagemDoFeed, (r) => r.status === 200 && r.tipo === 'image/png'],
  ['/api/pinterest-pin-image?slug=artigo-que-nao-existe', vaiPara('/og.png')],
  ['/api/black-friday-imagem?formato=og', (r) => r.status === 200 && r.tipo === 'image/jpeg'],
  ['/admin/afiliados', (r) => r.status === 403],
  ['/api/threads-auth', (r) => (teste ? r.status === 503 : r.status === 302 && r.destino.startsWith('https://threads.net/'))],
  ['/api/pinterest-oauth-callback', (r) => (teste ? r.status === 503 : r.status === 302 && r.destino.startsWith('https://www.pinterest.com/'))],
]

let falhas = 0
for (const [caminho, certo] of VERIFICACOES) {
  let ok = false
  let nota = ''
  // Logo após a publicação a rede da Cloudflare pode servir ainda a versão anterior.
  for (let i = 0; i < 4 && !ok; i++) {
    if (i) await new Promise((r) => setTimeout(r, 8000))
    try {
      const res = await fetch(base + caminho, { redirect: 'manual', signal: AbortSignal.timeout(20_000) })
      const r = { status: res.status, tipo: res.headers.get('content-type') ?? '', destino: res.headers.get('location'), corpo: await res.text() }
      nota = `${r.status} ${r.tipo} ${r.destino ?? ''}`
      ok = certo(r)
    } catch (err) {
      nota = String(err)
    }
  }
  if (!ok) falhas++
  console.log(`${ok ? '✅' : '❌'} ${caminho} (${nota.trim()})`)
}
console.log(`${VERIFICACOES.length - falhas} de ${VERIFICACOES.length} verificações passaram.`)
process.exit(falhas ? 1 : 0)
