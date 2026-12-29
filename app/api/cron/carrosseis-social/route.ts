import { NextRequest, NextResponse } from 'next/server'
import { redis } from '@/lib/redis'
import { getMetaPageToken } from '@/lib/meta-token'
import { getThreadsAccessToken } from '@/lib/threads-token'
import { getPinterestAccessToken } from '@/lib/pinterest'
import { hojeLisboa } from '@/lib/irun-config'
import {
  REDES_CARROSSEL,
  carrosseisDevidos,
  imagensDoCarrossel,
  legendaDoCarrossel,
  linkDoCarrossel,
  type Carrossel,
  type RedeCarrossel,
} from '@/lib/carrosseis'

/**
 * GET /api/cron/carrosseis-social?platform=facebook|instagram|threads|pinterest
 *
 * Publica, no máximo, um carrossel por chamada: o mais antigo cuja data já
 * chegou e que ainda não saiu nessa rede. Se um dia falhar, sai no seguinte.
 *
 * Nunca publica o mesmo duas vezes: a trava no Redis só é libertada quando há
 * a certeza de que nada foi publicado. Se a resposta do passo final se perder
 * (timeout, erro de rede), a trava fica, porque a publicação pode ter saído.
 */
export const maxDuration = 60

const GRAPH = 'https://graph.facebook.com/v19.0'
const THREADS = 'https://graph.threads.net/v1.0'

const NOMES: Record<RedeCarrossel, string> = { facebook: 'Facebook', instagram: 'Instagram', threads: 'Threads', pinterest: 'Pinterest' }

type Resultado = { success: boolean; id?: string; error?: string; incerto?: boolean }

class ErroMeta extends Error {}

function autorizado(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  return !!secret && req.headers.get('authorization') === `Bearer ${secret}`
}

function configurado(v: string | undefined): v is string {
  return !!v && v !== 'placeholder'
}

/** POST à Graph API ou à API do Threads; lança ErroMeta quando a Meta recusa explicitamente o pedido. */
async function postMeta(caminho: string, corpo: Record<string, unknown>, token: string, base = GRAPH) {
  const res = await fetch(`${base}/${caminho}`, {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...corpo, access_token: token }),
  })
  const d = await res.json()
  if (!res.ok || d.error) throw new ErroMeta(d.error?.message ?? `HTTP ${res.status}`)
  if (!d.id) throw new Error('Resposta da Meta sem id')
  return d as { id: string }
}

/** Passo que torna a publicação visível: só uma recusa explícita garante que não saiu. */
async function passoFinal(pedido: () => Promise<{ id: string }>): Promise<Resultado> {
  try {
    return { success: true, id: (await pedido()).id }
  } catch (err) {
    return { success: false, error: String(err), incerto: !(err instanceof ErroMeta) }
  }
}

async function publicarFacebook(c: Carrossel): Promise<Resultado> {
  const token = await getMetaPageToken()
  const pageId = process.env.META_PAGE_ID
  if (!configurado(token) || !configurado(pageId)) return { success: false, error: 'Credenciais Meta em falta' }

  // As fotos sobem por publicar (invisíveis) e só depois são juntas numa publicação.
  const fotos = await Promise.all(
    imagensDoCarrossel(c, 'facebook').map((url) => postMeta(`${pageId}/photos`, { url, published: false }, token)),
  )
  const r = await passoFinal(() =>
    postMeta(
      `${pageId}/feed`,
      { message: legendaDoCarrossel(c, 'facebook'), attached_media: fotos.map((f) => ({ media_fbid: f.id })) },
      token,
    ),
  )
  if (r.success) {
    await postMeta(`${r.id}/comments`, { message: `Artigo completo: ${linkDoCarrossel(c, 'facebook')}` }, token).catch(
      (err) => console.error(`[carrosseis-social] comentário com o link falhou: ${err}`),
    )
  }
  return r
}

/** Espera que o Instagram acabe de processar o contentor (até cerca de 20 s). */
async function esperarPronto(id: string, token: string): Promise<void> {
  for (let i = 0; i < 8; i++) {
    const res = await fetch(`${GRAPH}/${id}?fields=status_code&access_token=${encodeURIComponent(token)}`, { cache: 'no-store' })
    const d = await res.json()
    if (d.status_code === 'FINISHED') return
    if (d.status_code === 'ERROR' || d.status_code === 'EXPIRED') throw new Error(`Contentor do Instagram: ${d.status_code}`)
    await new Promise((r) => setTimeout(r, 2500))
  }
  throw new Error('O Instagram não acabou de processar o carrossel a tempo')
}

async function publicarInstagram(c: Carrossel): Promise<Resultado> {
  const token = await getMetaPageToken()
  const igId = process.env.META_IG_ACCOUNT_ID
  if (!configurado(token) || !configurado(igId)) return { success: false, error: 'Credenciais Instagram em falta' }

  const itens = await Promise.all(
    imagensDoCarrossel(c, 'instagram').map((image_url) => postMeta(`${igId}/media`, { image_url, is_carousel_item: true }, token)),
  )
  await Promise.all(itens.map((i) => esperarPronto(i.id, token)))
  const pai = await postMeta(
    `${igId}/media`,
    { media_type: 'CAROUSEL', children: itens.map((i) => i.id).join(','), caption: legendaDoCarrossel(c, 'instagram') },
    token,
  )
  await esperarPronto(pai.id, token)
  return passoFinal(() => postMeta(`${igId}/media_publish`, { creation_id: pai.id }, token))
}

/** Espera que o Threads acabe de processar o contentor (até cerca de 20 s). */
async function esperarThreads(id: string, token: string): Promise<void> {
  for (let i = 0; i < 8; i++) {
    const res = await fetch(`${THREADS}/${id}?fields=status,error_message&access_token=${encodeURIComponent(token)}`, { cache: 'no-store' })
    const d = await res.json()
    if (d.status === 'FINISHED') return
    if (d.status === 'ERROR' || d.status === 'EXPIRED') throw new Error(`Contentor do Threads: ${d.error_message ?? d.status}`)
    await new Promise((r) => setTimeout(r, 2500))
  }
  throw new Error('O Threads não acabou de processar o carrossel a tempo')
}

async function publicarThreads(c: Carrossel): Promise<Resultado> {
  const token = await getThreadsAccessToken()
  const userId = process.env.THREADS_USER_ID
  if (!configurado(token) || !configurado(userId)) return { success: false, error: 'Credenciais Threads em falta' }

  const itens = await Promise.all(
    imagensDoCarrossel(c, 'threads').map((image_url) =>
      postMeta(`${userId}/threads`, { media_type: 'IMAGE', image_url, is_carousel_item: true }, token, THREADS),
    ),
  )
  await Promise.all(itens.map((i) => esperarThreads(i.id, token)))
  const pai = await postMeta(
    `${userId}/threads`,
    { media_type: 'CAROUSEL', children: itens.map((i) => i.id).join(','), text: legendaDoCarrossel(c, 'threads') },
    token,
    THREADS,
  )
  await esperarThreads(pai.id, token)
  return passoFinal(() => postMeta(`${userId}/threads_publish`, { creation_id: pai.id }, token, THREADS))
}

async function publicarPinterest(c: Carrossel): Promise<Resultado> {
  const token = await getPinterestAccessToken()
  const boardId = process.env.PINTEREST_BOARD_ID
  if (!configurado(token ?? undefined) || !configurado(boardId)) return { success: false, error: 'Credenciais Pinterest em falta' }

  const link = linkDoCarrossel(c, 'pinterest')
  // Um único pedido cria o pin, por isso é sempre o passo final.
  return passoFinal(async () => {
    const res = await fetch('https://api.pinterest.com/v5/pins', {
      method: 'POST',
      cache: 'no-store',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        board_id: boardId,
        title: c.titulo,
        description: legendaDoCarrossel(c, 'pinterest'),
        link,
        media_source: {
          source_type: 'multiple_image_urls',
          items: imagensDoCarrossel(c, 'pinterest').map((url) => ({ url, link, title: c.titulo })),
        },
      }),
    })
    if (res.status >= 400 && res.status < 500) {
      const d = await res.json().catch(() => ({}))
      throw new ErroMeta(`Pinterest ${res.status}: ${d.message ?? 'pedido recusado'} (código ${d.code ?? '?'})`)
    }
    if (!res.ok) throw new Error(`Pinterest HTTP ${res.status}`)
    const d = await res.json()
    if (!d.id) throw new Error('Resposta do Pinterest sem id')
    return { id: String(d.id) }
  })
}

const PUBLICAR: Record<RedeCarrossel, (c: Carrossel) => Promise<Resultado>> = {
  facebook: publicarFacebook,
  instagram: publicarInstagram,
  threads: publicarThreads,
  pinterest: publicarPinterest,
}

async function registar(c: Carrossel, rede: RedeCarrossel, r: Resultado) {
  try {
    const agora = new Date().toISOString()
    const key = `social-log:${agora.slice(0, 10)}`
    await redis.rpush(key, JSON.stringify({
      timestamp: agora,
      article: { title: `Carrossel: ${c.titulo}`, slug: c.slug },
      platform: NOMES[rede],
      success: r.success,
      error: r.error ?? null,
    }))
    await redis.expire(key, 60 * 60 * 24 * 30)
  } catch {
    /* o registo nunca bloqueia a publicação */
  }
}

export async function GET(req: NextRequest) {
  if (!autorizado(req)) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const pedida = req.nextUrl.searchParams.get('platform')
  const rede = REDES_CARROSSEL.find((r) => r === pedida)
  if (!rede) {
    return NextResponse.json({ error: `platform tem de ser ${REDES_CARROSSEL.join(', ')}` }, { status: 400 })
  }

  const hoje = hojeLisboa()

  // Um carrossel por dia e por rede, mesmo que o cron dispare duas vezes.
  const chaveDia = `carrossel-dia:${hoje}:${rede}`
  for (const c of carrosseisDevidos(hoje, rede)) {
    const chave = `carrossel:${c.nome}:${rede}`
    if (await redis.exists(chave)) continue
    if (!(await redis.set(chaveDia, c.nome, { nx: true, ex: 60 * 60 * 24 * 2 }))) {
      return NextResponse.json({ rede, publicado: false, motivo: 'já houve um carrossel hoje' })
    }
    await redis.set(chave, new Date().toISOString(), { ex: 60 * 60 * 24 * 60 })

    let r: Resultado
    try {
      r = await PUBLICAR[rede](c)
    } catch (err) {
      // Falhou antes do passo final: nada ficou visível.
      r = { success: false, error: String(err) }
    }
    if (!r.success && !r.incerto) await redis.del(chave, chaveDia).catch(() => undefined)

    await registar(c, rede, r)
    console.log(`[carrosseis-social] ${c.nome} ${rede}: ${r.success ? 'ok' : r.error}`)
    return NextResponse.json({ rede, carrossel: c.nome, ...r }, { status: r.success ? 200 : 502 })
  }

  return NextResponse.json({ rede, publicado: false, motivo: 'nada por publicar' })
}
