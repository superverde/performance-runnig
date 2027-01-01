/**
 * GET  /api/sondagem?id=<id>         → contagens atuais
 * POST /api/sondagem { id, opcao }   → regista voto e devolve contagens
 *
 * Sem registo e sem dados pessoais. Para evitar votos repetidos guarda-se, 30
 * dias, um hash (com sal) do IP — nunca o IP em claro.
 */
import { type Env, getRedis, json, readJson, clientIp, sha256Hex } from '../_shared'
import { sondagemPorId } from '../../lib/sondagens'

const TTL_DEDUPE = 60 * 60 * 24 * 30 // 30 dias

async function contagens(redis: ReturnType<typeof getRedis>, id: string): Promise<Record<string, number>> {
  const raw = await redis.hgetall<Record<string, number>>(`sondagem:votos:${id}`)
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(raw ?? {})) out[k] = Number(v)
  return out
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const id = new URL(request.url).searchParams.get('id')
  if (!id || !sondagemPorId(id)) return json({ error: 'Sondagem desconhecida' }, 400)
  return json({ id, contagens: await contagens(getRedis(env), id) })
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await readJson<{ id?: string; opcao?: string }>(request)
  if (!body) return json({ error: 'Corpo inválido' }, 400)

  const sondagem = body.id ? sondagemPorId(body.id) : null
  // Só aceitamos opções que existem na definição — nada de escrita livre.
  if (!sondagem || !body.opcao || !sondagem.opcoes.includes(body.opcao)) {
    return json({ error: 'Voto inválido' }, 400)
  }

  const redis = getRedis(env)
  const sal = env.INTERNAL_API_KEY ?? 'performance-running'
  const hash = (await sha256Hex(`${sal}:${sondagem.id}:${clientIp(request)}`)).slice(0, 24)
  const chaveDedupe = `sondagem:ip:${hash}`
  const jaVotou = await redis.get(chaveDedupe)

  if (!jaVotou) {
    await redis.hincrby(`sondagem:votos:${sondagem.id}`, body.opcao, 1)
    await redis.set(chaveDedupe, body.opcao, { ex: TTL_DEDUPE })
  }

  return json({ id: sondagem.id, contagens: await contagens(redis, sondagem.id), repetido: !!jaVotou })
}
