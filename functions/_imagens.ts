import type { Env } from './_shared'

export type EnvImagens = Env & { ASSETS: { fetch(pedido: Request | string | URL): Promise<Response> } }

/** Serve uma imagem de out/img-geradas/; se não existir, a de partilha do site. */
export async function servirImagem(request: Request, env: EnvImagens, ficheiro: string | null): Promise<Response> {
  const res = ficheiro ? await env.ASSETS.fetch(new URL(`/img-geradas/${ficheiro}`, request.url)) : null
  // Sem ficheiro, a Cloudflare Pages responde com a página 404 em HTML.
  if (!res?.ok || !res.headers.get('content-type')?.startsWith('image/')) return Response.redirect(new URL('/og.png', request.url).href, 302)
  const saida = new Response(res.body, res)
  saida.headers.set('Cache-Control', 'public, max-age=86400')
  return saida
}
