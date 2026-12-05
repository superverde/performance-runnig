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
import { cpSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const ROOT = process.cwd()
const STASH = path.join(ROOT, '.static-stash')
// Partes que só existem com servidor: ficam de fora do export.
const SERVER_ONLY = ['app/api', 'app/admin', 'middleware.ts']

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
restore()

// Traduções servidas como ficheiros estáticos (substitui /api/messages).
mkdirSync(path.join(ROOT, 'public/messages'), { recursive: true })
cpSync(path.join(ROOT, 'messages'), path.join(ROOT, 'public/messages'), { recursive: true })

let status = 1
try {
  stash()
  rmSync(path.join(ROOT, '.next'), { recursive: true, force: true })
  const r = spawnSync('npx', ['next', 'build'], {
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
const lines = []
const blogDir = path.join(ROOT, 'content', 'blog')
if (existsSync(blogDir)) {
  for (const f of readdirSync(blogDir)) {
    if (!f.endsWith('.md')) continue
    const slug = f.replace(/\.md$/, '')
    if (deaccent(slug) !== slug) lines.push(`/blog/${encodeURI(slug)} /blog/${deaccent(slug)} 301`)
  }
}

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

writeFileSync(path.join(ROOT, 'out', '_redirects'), lines.join('\n') + '\n')

// Cabeçalhos de cache: ficheiros com hash são imutáveis; HTML revalida sempre
// (a Cloudflare serve 304 em milissegundos, sem gastar CPU).
writeFileSync(
  path.join(ROOT, 'out', '_headers'),
  [
    '/_next/static/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '/pool-images/*',
    '  Cache-Control: public, max-age=604800',
    '/messages/*',
    '  Cache-Control: public, max-age=3600',
    '/videos/*',
    '  Cache-Control: public, max-age=604800',
    '/api/grupos-posts.json',
    '  Cache-Control: public, max-age=300',
    '',
  ].join('\n'),
)
console.log(`[build-static] out/ pronto (${lines.length - 1} redirecionamentos de acentos + /api/grupos-posts)`)
