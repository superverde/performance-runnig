/**
 * Peças comuns às páginas de autorização das redes (Threads e Pinterest); na
 * Vercel era lib/pagina-autorizacao.ts. As chaves são trocadas e gravadas no
 * servidor; nunca aparecem na página.
 */
const COOKIE = 'oauth_estado'

/** Envia para a página de consentimento da rede, com um estado aleatório contra pedidos forjados. */
export function pedirAutorizacao(url: URL, caminho: string): Response {
  const estado = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
  url.searchParams.set('state', estado)
  return new Response(null, {
    status: 302,
    headers: {
      Location: url.href,
      'Cache-Control': 'no-store',
      'Set-Cookie': `${COOKIE}=${estado}; Path=${caminho}; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
    },
  })
}

export function estadoValido(request: Request): boolean {
  const cookies = (request.headers.get('Cookie') ?? '').split(/;\s*/)
  const guardado = cookies.find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1)
  return !!guardado && guardado === new URL(request.url).searchParams.get('state')
}

/** Página simples com o resultado. Só recebe textos fixos do próprio site. */
export function pagina(titulo: string, texto: string, status = 200): Response {
  return new Response(
    `<!doctype html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${titulo}</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0a0a0a;color:#fff;font:18px/1.6 system-ui,sans-serif">
<main style="max-width:32rem;padding:2rem"><h1 style="font-size:1.75rem;margin:0 0 .75rem">${titulo}</h1><p style="margin:0;color:#d4d4d4">${texto}</p></main></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } },
  )
}

export const copiaDeTeste = () =>
  pagina('Cópia de teste', 'As autorizações das redes só se renovam no site a sério. Nada foi alterado.', 503)
