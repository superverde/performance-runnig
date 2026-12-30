/**
 * Testa as funções da Cloudflare que mexem em chaves (autorização do Threads e
 * do Pinterest) e as que substituem páginas da Vercel, com respostas de faz de
 * conta das redes. Uso: npx tsx scripts/testar-funcoes.ts
 */
import assert from 'node:assert/strict'
import { onRequestGet as threads } from '../functions/api/threads-auth'
import { onRequestGet as pinterest } from '../functions/api/pinterest-oauth-callback'
import { onRequestGet as afiliados } from '../functions/admin/afiliados'
import { onRequestGet as pin } from '../functions/api/pinterest-pin-image'
import { onRequestGet as bf } from '../functions/api/black-friday-imagem'

const SITE = 'https://www.performancerunning.pt'
const ENV = {
  AMBIENTE: 'producao', UPSTASH_REDIS_REST_URL: 'https://redis.teste', UPSTASH_REDIS_REST_TOKEN: 't', INTERNAL_API_KEY: 'chave-interna',
  THREADS_APP_ID: 'app', THREADS_APP_SECRET: 'segredo', THREADS_USER_ID: '42',
  PINTEREST_APP_ID: 'app', PINTEREST_APP_SECRET: 'segredo', PINTEREST_BOARD_ID: '7',
  ASSETS: { fetch: async (u: URL) => u.pathname.includes('existe')
    ? new Response('png', { headers: { 'content-type': 'image/png' } })
    : new Response('<html>', { status: 404, headers: { 'content-type': 'text/html' } }) },
}
let gravado: unknown[][] = []
let conta = '42'
let album = '7'
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(input instanceof Request ? input.url : input)
  if (url.hostname === 'redis.teste') {
    const c = JSON.parse(String(init?.body))
    const varios = Array.isArray(c[0]) ? c : [c]
    gravado.push(...varios.filter((x: unknown[]) => String(x[0]).toLowerCase() === 'set'))
    const r = varios.map((x: unknown[]) => ({ result: String(x[0]).toLowerCase() === 'hgetall' ? ['<b>x</b>', '5'] : 'OK' }))
    return Response.json(Array.isArray(c[0]) ? r : r[0])
  }
  if (url.pathname === '/v1.0/me') return Response.json({ id: conta })
  if (url.hostname === 'graph.threads.net') return Response.json({ access_token: 'nova-secreta', expires_in: 5184000 })
  if (url.pathname === '/v5/boards') return Response.json({ items: [{ id: album }] })
  if (url.hostname === 'api.pinterest.com') return Response.json({ access_token: 'a', refresh_token: 'nova-secreta' })
  throw new Error(`pedido inesperado: ${url}`)
}) as typeof fetch

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const chamar = async (f: any, caminho: string, cookie = '', env: object = ENV): Promise<Response> =>
  f({ request: new Request(SITE + caminho, { headers: cookie ? { cookie } : {} }), env, waitUntil() {} })

async function main() {
  for (const [nome, f, caminho, chave, trocarConta] of [
    ['threads', threads, '/api/threads-auth', 'threads:token', () => { conta = '99' }],
    ['pinterest', pinterest, '/api/pinterest-oauth-callback', 'pinterest:refresh-token', () => { album = '8' }],
  ] as const) {
    assert.equal((await chamar(f, caminho, '', { ...ENV, AMBIENTE: undefined })).status, 503, `${nome}: cópia de teste não autoriza`)
    const ida = await chamar(f, caminho)
    assert.equal(ida.status, 302)
    const destino = new URL(ida.headers.get('location')!)
    assert.equal(destino.searchParams.get('redirect_uri'), SITE + caminho)
    const estado = destino.searchParams.get('state')!
    const cookie = ida.headers.get('set-cookie')!
    assert.match(cookie, /HttpOnly; Secure; SameSite=Lax/)
    assert.equal((await chamar(f, `${caminho}?code=x&state=forjado`, cookie.split(';')[0])).status, 400, `${nome}: estado forjado`)
    assert.equal((await chamar(f, `${caminho}?code=x&state=${estado}`)).status, 400, `${nome}: sem cookie`)
    assert.equal(gravado.length, 0)
    const volta = await chamar(f, `${caminho}?code=x&state=${estado}`, cookie.split(';')[0])
    assert.equal(volta.status, 200)
    assert.ok(!(await volta.text()).includes('nova-secreta'), `${nome}: a chave não aparece na página`)
    assert.equal(gravado[0][1], chave)
    assert.ok(String(gravado[0][2]).includes('nova-secreta'))
    gravado = []
    trocarConta()
    assert.equal((await chamar(f, `${caminho}?code=x&state=${estado}`, cookie.split(';')[0])).status, 403, `${nome}: outra conta`)
    assert.equal(gravado.length, 0)
  }
  assert.equal((await chamar(afiliados, '/admin/afiliados?key=errada')).status, 403)
  const pag = await (await chamar(afiliados, '/admin/afiliados?key=chave-interna')).text()
  assert.ok(pag.includes('&#60;b&#62;x') && !pag.includes('<b>x') && !pag.includes('chave-interna'))
  assert.equal((await chamar(pin, '/api/pinterest-pin-image?slug=existe')).headers.get('content-type'), 'image/png')
  assert.equal((await chamar(pin, '/api/pinterest-pin-image?slug=../segredo')).status, 302)
  assert.equal((await chamar(bf, '/api/black-friday-imagem?data=2026-11-20')).status, 302)
  console.log('Funções da Cloudflare: autorizações, afiliados e imagens passaram.')
}
main().catch((e) => { console.error(e); process.exit(1) })
