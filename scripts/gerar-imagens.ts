/**
 * Gera no build as imagens que na Vercel eram feitas a pedido e escreve-as em
 * out/img-geradas/. functions/api/{pinterest-pin-image,black-friday-imagem}.ts
 * servem-nas nos endereços de sempre.
 *
 * Pins: os artigos do feed do Pinterest. Black Friday: a imagem do link e, só
 * enquanto a campanha estiver por acabar, as de cada dia.
 * Uso: npx tsx --tsconfig scripts/tsconfig.json scripts/gerar-imagens.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { NextRequest } from 'next/server'
import { CALENDARIO } from '../lib/black-friday-campanha'
import { hojeLisboa } from '../lib/data-lisboa'

const DESTINO = 'out/img-geradas'
const BASE = 'https://www.performancerunning.pt/api'

type Rota = (req: NextRequest) => Promise<Response>

async function gravar(rota: Rota, consulta: string, ficheiro: string) {
  const res = await rota(new NextRequest(`${BASE}/${consulta}`))
  const corpo = Buffer.from(await res.arrayBuffer())
  if (!res.ok || !res.headers.get('content-type')?.startsWith('image/') || corpo.length < 5000) {
    throw new Error(`${consulta}: imagem não gerada (HTTP ${res.status}, ${corpo.length} bytes)`)
  }
  const destino = path.join(DESTINO, ficheiro)
  mkdirSync(path.dirname(destino), { recursive: true })
  writeFileSync(destino, corpo)
}

// Caminho montado em variável: durante o build estático app/api está afastada e a
// verificação de tipos do Next falharia num import direto.
const importarRota = async (nome: string): Promise<Rota> => (await import(`../app/api/${nome}/route`)).GET

async function main() {
  const pin = await importarRota('pinterest-pin-image')
  const blackFriday = await importarRota('black-friday-imagem')
  const feed = readFileSync('out/feed-pinterest.xml', 'utf8')
  const slugs = Array.from(new Set(Array.from(feed.matchAll(/pinterest-pin-image\?slug=([^"&]+)/g), (m) => decodeURIComponent(m[1]))))
  if (!slugs.length) throw new Error('o feed do Pinterest não tem imagens')
  for (const slug of slugs) await gravar(pin, `pinterest-pin-image?slug=${encodeURIComponent(slug)}`, `pins/${slug}.png`)

  await gravar(blackFriday, 'black-friday-imagem?formato=og', 'black-friday/og.jpg')
  const dias = CALENDARIO.filter((d) => d.data >= hojeLisboa()).map((d) => d.data)
  for (const data of dias) {
    await gravar(blackFriday, `black-friday-imagem?data=${data}`, `black-friday/${data}.png`)
    await gravar(blackFriday, `black-friday-imagem?data=${data}&fmt=jpg`, `black-friday/${data}.jpg`)
  }
  console.log(`[imagens] ${slugs.length} pins e ${1 + dias.length * 2} de Black Friday`)
}

main().catch((err) => {
  console.error('[imagens]', err)
  process.exit(1)
})
