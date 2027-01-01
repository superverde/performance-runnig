#!/usr/bin/env node
/**
 * Confere uma publicação na Cloudflare, só com leituras: páginas, endereços
 * antigos, imagens e funções. Uso: node scripts/verificar-publicacao.mjs <url> [teste]
 */
import { existsSync } from 'node:fs'

const [base, modo] = process.argv.slice(2)
const teste = modo === 'teste'
const pagina = (r) => r.status === 200 && r.tipo.startsWith('text/html')
const vaiPara = (destino) => (r) => [301, 302].includes(r.status) && (r.destino ?? '').endsWith(destino)

// Um projeto acabado de criar pode dar 522 no primeiro minuto.
for (let i = 0; i < 9; i++) {
  if ((await fetch(base).catch(() => null))?.status === 200) break
  await new Promise((r) => setTimeout(r, 10_000))
}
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
  ['/servicos', vaiPara('/consulta')],
  // O favicon chega ao juntar o main com o PR 45; a partir daí tem de abrir.
  ...(existsSync('app/favicon.ico') ? [['/favicon.ico', (r) => r.status === 200 && r.tipo.startsWith('image/')]] : []),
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
// Páginas de administração com as chaves verdadeiras. Só se escreve se abriram.
let extra = 0
for (const [nome, caminho, param, chave, texto] of [
  ['cliques de afiliado', '/admin/afiliados', 'key', process.env.INTERNAL_API_KEY, 'Desde sempre'],
  ['lista de subscritores', '/api/newsletter', 'secret', process.env.ADMIN_SECRET, '"count"'],
]) {
  if (teste || !chave) continue
  extra++
  const res = await fetch(`${base}${caminho}?${new URLSearchParams({ [param]: chave })}`).catch(() => null)
  const ok = res?.status === 200 && (await res.text()).includes(texto)
  if (!ok) falhas++
  console.log(`${ok ? '✅' : '❌'} ${nome}, com a chave (${res?.status ?? 'sem resposta'})`)
}
// A consulta, com uma pergunta verdadeira à IA (na cópia de teste não há chave).
if (!teste) {
  extra++
  const res = await fetch(`${base}/api/consulta`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'Corro 30 km por semana. Quantas vezes devo fazer séries?' }] }),
    signal: AbortSignal.timeout(60_000),
  }).catch(() => null)
  const d = await res?.json().catch(() => null)
  const ok = res?.status === 200 && d?.reply?.length > 40
  if (!ok) falhas++
  console.log(`${ok ? '✅' : '❌'} consulta (${res?.status ?? 'sem resposta'}): ${String(d?.reply ?? d?.error ?? '').replace(/\s+/g, ' ').slice(0, 400)}`)
}
const mapa = await (await fetch(`${base}/sitemap.xml`)).text()
console.log(`Artigos no mapa do site: ${new Set(mapa.match(/\/blog\/[a-z0-9-]+(?=<)/g)).size}`)
console.log(`${VERIFICACOES.length + extra - falhas} de ${VERIFICACOES.length + extra} verificações passaram.`)
process.exit(falhas ? 1 : 0)
