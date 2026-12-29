import { randomBytes } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'

/**
 * Peças comuns às páginas de autorização das redes (Threads e Pinterest).
 * As chaves são trocadas e gravadas no servidor; nunca aparecem na página.
 */
const COOKIE = 'oauth_estado'

/** Envia para a página de consentimento da rede, com um estado aleatório contra pedidos forjados. */
export function pedirAutorizacao(url: URL, caminho: string): NextResponse {
  const estado = randomBytes(16).toString('hex')
  url.searchParams.set('state', estado)
  const res = NextResponse.redirect(url)
  res.cookies.set(COOKIE, estado, { httpOnly: true, secure: true, sameSite: 'lax', path: caminho, maxAge: 600 })
  return res
}

export function estadoValido(req: NextRequest): boolean {
  const guardado = req.cookies.get(COOKIE)?.value
  return !!guardado && guardado === req.nextUrl.searchParams.get('state')
}

/** Página simples com o resultado. Só recebe textos fixos do próprio site. */
export function pagina(titulo: string, texto: string, status = 200): NextResponse {
  return new NextResponse(
    `<!doctype html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${titulo}</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0a0a0a;color:#fff;font:18px/1.6 system-ui,sans-serif">
<main style="max-width:32rem;padding:2rem"><h1 style="font-size:1.75rem;margin:0 0 .75rem">${titulo}</h1><p style="margin:0;color:#d4d4d4">${texto}</p></main></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } },
  )
}
