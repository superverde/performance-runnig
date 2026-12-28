import { NextRequest, NextResponse } from 'next/server'
import { redis } from '@/lib/redis'
import { hojeLisboa } from '@/lib/irun-config'
import {
  carrosseisDevidos,
  imagensDoCarrossel,
  legendaDoCarrossel,
  linkDoCarrossel,
  type Carrossel,
  type RedeCarrossel,
} from '@/lib/carrosseis'

/**
 * GET /api/cron/carrosseis-social?platform=facebook|instagram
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

type Resultado = { success: boolean; id?: string; error?: string; incerto?: boolean }

class ErroMeta extends Error {}

function autorizado(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  return !!secret && req.headers.get('authorization') === `Bearer ${secret}`
}

function configurado(v: string | undefined): v is string {
  return !!v && v !== 'placeholder'
}

/** POST à Graph API; lança ErroMeta quando a Meta recusa explicitamente o pedido. */
async function postMeta(caminho: string, corpo: Record<string, unknown>, token: string) {
  const res = await fetch(`${GRAPH}/${caminho}`, {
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

/**
 * O Facebook só aceita publicações com a chave da própria página. Se em
 * META_PAGE_ACCESS_TOKEN estiver uma chave de utilizador, pede-se a da página
 * com ela; se já for a da página, a Meta devolve a mesma. O registo diz qual
 * está gravada e quando expira (0 = nunca), sem mostrar a chave.
 */
async function chaveDaPagina(guardada: string, pageId: string): Promise<string> {
  const ler = async (caminho: string) => {
    const res = await fetch(`${GRAPH}/${caminho}access_token=${encodeURIComponent(guardada)}`, { cache: 'no-store' })
    return res.json()
  }
  const [info, pagina] = await Promise.all([
    ler(`debug_token?input_token=${encodeURIComponent(guardada)}&`).catch(() => null),
    ler(`${pageId}?fields=access_token&`).catch(() => null),
  ])
  console.log(
    `[carrosseis-social] chave gravada: tipo=${info?.data?.type ?? '?'} expira=${info?.data?.expires_at ?? '?'} ` +
      `permissoes=${info?.data?.scopes?.join(',') ?? '?'} pagina=${pagina?.access_token ? 'obtida' : pagina?.error?.message ?? 'sem chave'}`,
  )
  return pagina?.access_token ?? guardada
}

async function publicarFacebook(c: Carrossel): Promise<Resultado> {
  const guardada = process.env.META_PAGE_ACCESS_TOKEN
  const pageId = process.env.META_PAGE_ID
  if (!configurado(guardada) || !configurado(pageId)) return { success: false, error: 'Credenciais Meta em falta' }
  const token = await chaveDaPagina(guardada, pageId)

  // As fotos sobem por publicar (invisíveis) e só depois são juntas numa publicação.
  const fotos = await Promise.all(
    imagensDoCarrossel(c).map((url) => postMeta(`${pageId}/photos`, { url, published: false }, token)),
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
  const token = process.env.META_PAGE_ACCESS_TOKEN
  const igId = process.env.META_IG_ACCOUNT_ID
  if (!configurado(token) || !configurado(igId)) return { success: false, error: 'Credenciais Instagram em falta' }

  const itens = await Promise.all(
    imagensDoCarrossel(c).map((image_url) => postMeta(`${igId}/media`, { image_url, is_carousel_item: true }, token)),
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

async function registar(c: Carrossel, rede: RedeCarrossel, r: Resultado) {
  try {
    const agora = new Date().toISOString()
    const key = `social-log:${agora.slice(0, 10)}`
    await redis.rpush(key, JSON.stringify({
      timestamp: agora,
      article: { title: `Carrossel: ${c.titulo}`, slug: c.slug },
      platform: rede === 'facebook' ? 'Facebook' : 'Instagram',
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

  const rede = req.nextUrl.searchParams.get('platform')
  if (rede !== 'facebook' && rede !== 'instagram') {
    return NextResponse.json({ error: 'platform tem de ser facebook ou instagram' }, { status: 400 })
  }

  const hoje = hojeLisboa()

  // Um carrossel por dia e por rede, mesmo que o cron dispare duas vezes.
  const chaveDia = `carrossel-dia:${hoje}:${rede}`
  for (const c of carrosseisDevidos(hoje)) {
    const chave = `carrossel:${c.nome}:${rede}`
    if (await redis.exists(chave)) continue
    if (!(await redis.set(chaveDia, c.nome, { nx: true, ex: 60 * 60 * 24 * 2 }))) {
      return NextResponse.json({ rede, publicado: false, motivo: 'já houve um carrossel hoje' })
    }
    await redis.set(chave, new Date().toISOString(), { ex: 60 * 60 * 24 * 60 })

    let r: Resultado
    try {
      r = rede === 'facebook' ? await publicarFacebook(c) : await publicarInstagram(c)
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
