#!/usr/bin/env node
/**
 * Gera o site 100% estático em `out/` para a Cloudflare Pages.
 *
 * O Next.js não permite `output: 'export'` com rotas de API, middleware nem
 * páginas dinâmicas. Em vez de apagar essas partes (a Vercel continua a
 * usá-las até a migração acabar), este script afasta-as temporariamente,
 * compila e repõe-as — mesmo que a compilação falhe.
 *
 * Depois do build gera ainda os ficheiros de redirecionamento (`_redirects`)
 * dos URLs antigos com acentos, que antes eram tratados pelo middleware.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const ROOT = process.cwd()
const STASH = path.join(ROOT, '.static-stash')
// Partes que só existem com servidor: ficam de fora do export.
const SERVER_ONLY = ['app/api', 'app/admin', 'middleware.ts']

// O export do Next falha se uma rota [slug] não tiver nenhuma página. Enquanto
// não houver entrevistas aprovadas, essa rota fica de fora.
const semEntrevistas = spawnSync(
  'npx',
  ['tsx', '-e', "import('./lib/entrevistas.ts').then((m) => process.exit(m.ENTREVISTAS_APROVADAS.length === 0 ? 10 : 0))"],
  { cwd: ROOT },
).status === 10

function stash() {
  mkdirSync(STASH, { recursive: true })
  for (const rel of SERVER_ONLY) {
    const from = path.join(ROOT, rel)
    if (!existsSync(from)) continue
    const to = path.join(STASH, rel.replaceAll('/', '__'))
    renameSync(from, to)
  }
}

function restore() {
  if (!existsSync(STASH)) return
  for (const rel of SERVER_ONLY) {
    const from = path.join(STASH, rel.replaceAll('/', '__'))
    if (existsSync(from)) renameSync(from, path.join(ROOT, rel))
  }
  rmSync(STASH, { recursive: true, force: true })
}

// Se um build anterior foi interrompido a meio, repõe primeiro.
SERVER_ONLY.push('app/clubes/entrevistas')
restore()
if (!semEntrevistas) SERVER_ONLY.pop()

let status = 1
try {
  stash()
  rmSync(path.join(ROOT, '.next'), { recursive: true, force: true })
  const r = spawnSync('npm', ['run', 'build'], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, STATIC_EXPORT: '1' },
  })
  status = r.status ?? 1
} finally {
  restore()
}
if (status !== 0) process.exit(status)

// Redirecionamentos 301 de slugs com acentos para o slug ASCII (era do middleware).
const deaccent = (v) => v.normalize('NFD').replace(/[̀-ͯ]/g, '')
const lerJson = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), 'utf8'))
// A página /planos só redireciona; aqui passa a ser um 301 a sério.
const lines = ['/planos /consulta 301']
// Artigos que já estiveram publicados com acentos no endereço.
for (const slug of lerJson('lib/slugs-antigos-com-acentos.json')) {
  lines.push(`/blog/${encodeURI(slug)} /blog/${deaccent(slug)} 301`)
}

// Artigos fundidos: na Vercel é o redirects() do next.config.js.
const fundidos = lerJson('lib/artigos-fundidos.json')
for (const [antigo, atual] of Object.entries(fundidos)) {
  lines.push(`/blog/${antigo} ${atual.startsWith('/') ? atual : `/blog/${atual}`} 301`)
}

for (const [antiga, atual] of Object.entries(lerJson('lib/paginas-retiradas.json'))) lines.push(`${antiga} ${atual} 301`)

// /api/grupos-posts depende só do conteúdo (artigos de hoje, campanha): em vez
// de uma função em runtime, gera-se o JSON no build e serve-se como ficheiro.
const gp = spawnSync('npx', ['tsx', 'scripts/run-route.ts', '/api/grupos-posts', '--out', 'out/api/grupos-posts.json'], {
  cwd: ROOT,
  stdio: 'inherit',
  env: process.env,
})
if (gp.status !== 0) {
  console.error('[build-static] falhou a gerar /api/grupos-posts')
  process.exit(1)
}
lines.push('/api/grupos-posts /api/grupos-posts.json 200')

const img = spawnSync('npx', ['tsx', '--tsconfig', 'scripts/tsconfig.json', 'scripts/gerar-imagens.ts'], { cwd: ROOT, stdio: 'inherit' })
if (img.status !== 0) process.exit(1)

const tr = spawnSync('npx', ['tsx', 'scripts/gerar-traducao.ts'], { cwd: ROOT, stdio: 'inherit' })
if (tr.status !== 0) process.exit(1)

// Fontes em base64 das fotos: só servem para o build, não vão para o site.
rmSync(path.join(ROOT, 'out', 'pool-images-src'), { recursive: true, force: true })

writeFileSync(path.join(ROOT, 'out', '_redirects'), lines.join('\n') + '\n')

// Cabeçalhos de cache: ficheiros com hash são imutáveis; HTML revalida sempre
// (a Cloudflare serve 304 em milissegundos, sem gastar CPU).
writeFileSync(
  path.join(ROOT, 'out', '_headers'),
  [
    // Cópia de teste: fora do Google (o conteúdo é igual ao do site a sério).
    ...(process.env.COPIA_DE_TESTE === '1' ? ['/*', '  X-Robots-Tag: noindex, nofollow'] : []),
    // Os endereços *.pages.dev são cópias do site: nunca vão para o Google.
    'https://:projeto.pages.dev/*',
    '  X-Robots-Tag: noindex',
    'https://:versao.:projeto.pages.dev/*',
    '  X-Robots-Tag: noindex',
    '/_next/static/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/pool-images/*',
    '  Cache-Control: public, max-age=604800',
    '/messages/*',
    '  Cache-Control: public, max-age=3600',
    '/traducoes/*',
    '  Cache-Control: public, max-age=3600',
    '/videos/*',
    '  Cache-Control: public, max-age=604800',
    '/api/grupos-posts.json',
    '  Cache-Control: public, max-age=300',
    '',
  ].join('\n'),
)
console.log(`[build-static] out/ pronto (${lines.length - 1} redirecionamentos + /api/grupos-posts)`)
