/**
 * GET /api/pinterest-pin-image?slug=… → imagem do pin, gerada no build
 * (scripts/gerar-imagens.ts). Um artigo antigo, já fora do feed, recebe a
 * imagem de partilha do site em vez de um erro.
 */
import { servirImagem, type EnvImagens } from '../_imagens'

export const onRequestGet: PagesFunction<EnvImagens> = ({ request, env }) => {
  const slug = new URL(request.url).searchParams.get('slug') ?? ''
  return servirImagem(request, env, /^[a-z0-9-]+$/.test(slug) ? `pins/${slug}.png` : null)
}
