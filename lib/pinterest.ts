import { redis } from '@/lib/redis'

/**
 * Helper de autenticação Pinterest.
 *
 * Suporta dois modos:
 * 1. Token estático — define PINTEREST_ACCESS_TOKEN e usa-o diretamente.
 *    Simples, mas os access tokens da API v5 do Pinterest expiram
 *    (tipicamente 30 dias), por isso isto volta a partir ao fim de algum tempo.
 * 2. Refresh automático (recomendado) — define PINTEREST_APP_ID,
 *    PINTEREST_APP_SECRET e PINTEREST_REFRESH_TOKEN. A cada execução do cron,
 *    troca o refresh token por um access token novo, para nunca expirar
 *    silenciosamente.
 *
 * O refresh token também expira. Por isso o que o Pinterest devolve em cada
 * renovação fica no Redis e passa a ser o usado; a variável de ambiente serve
 * só de arranque. Para autorizar de novo: /api/pinterest-oauth-callback.
 *
 * Ver: https://developers.pinterest.com/docs/api/v5/oauth-token/
 */

const KEY = 'pinterest:refresh-token'

/** Grava o refresh token mais recente e esquece o access token em memória. */
export async function savePinterestRefreshToken(refreshToken: string): Promise<void> {
  await redis.set(KEY, refreshToken)
  cachedToken = null
}

let cachedToken: { token: string; expiresAt: number } | null = null

async function refreshAccessToken(): Promise<string | null> {
  const appId = process.env.PINTEREST_APP_ID
  const appSecret = process.env.PINTEREST_APP_SECRET
  const guardado = await redis.get<string>(KEY).catch(() => null)
  const refreshToken = guardado || process.env.PINTEREST_REFRESH_TOKEN

  if (!appId || !appSecret || !refreshToken) return null

  // Reutiliza o token em cache se ainda for válido por mais de 60s
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token
  }

  try {
    const basicAuth = Buffer.from(`${appId}:${appSecret}`).toString('base64')
    const res = await fetch('https://api.pinterest.com/v5/oauth/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        continuous_refresh: 'true',
      }),
    })
    const data = await res.json()
    if (!res.ok || !data.access_token) {
      console.error('Pinterest: falha ao renovar access token', data)
      return null
    }
    if (data.refresh_token && data.refresh_token !== refreshToken) {
      await redis.set(KEY, data.refresh_token).catch((err) => console.error('Pinterest: refresh token novo não gravado', err))
    }
    cachedToken = {
      token: data.access_token,
      expiresAt: Date.now() + (data.expires_in ?? 1800) * 1000,
    }
    return data.access_token
  } catch (err) {
    console.error('Pinterest: erro ao renovar access token', err)
    return null
  }
}

/**
 * Devolve um access token válido: tenta o refresh automático primeiro,
 * e recua para PINTEREST_ACCESS_TOKEN estático se o refresh não estiver configurado.
 */
export async function getPinterestAccessToken(): Promise<string | null> {
  const refreshed = await refreshAccessToken()
  if (refreshed) return refreshed
  return process.env.PINTEREST_ACCESS_TOKEN ?? null
}

export function pinterestRefreshConfigured(): boolean {
  return !!(process.env.PINTEREST_APP_ID && process.env.PINTEREST_APP_SECRET && process.env.PINTEREST_REFRESH_TOKEN)
}
