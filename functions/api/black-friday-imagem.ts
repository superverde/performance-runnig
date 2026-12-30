/** GET /api/black-friday-imagem?formato=og | ?data=AAAA-MM-DD[&fmt=jpg] → imagem gerada no build. */
import { servirImagem, type EnvImagens } from '../_imagens'

export const onRequestGet: PagesFunction<EnvImagens> = ({ request, env }) => {
  const q = new URL(request.url).searchParams
  const data = q.get('data') ?? ''
  const nome = q.get('formato') === 'og' ? 'og.jpg' : /^\d{4}-\d{2}-\d{2}$/.test(data) ? `${data}.${q.get('fmt') === 'jpg' ? 'jpg' : 'png'}` : null
  return servirImagem(request, env, nome && `black-friday/${nome}`)
}
