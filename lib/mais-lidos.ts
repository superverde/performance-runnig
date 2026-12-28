// SERVER ONLY
import { unstable_cache } from 'next/cache'
import { redis } from '@/lib/redis'
import { getAllArticles, type ArticleMeta } from '@/lib/articles'

/**
 * Artigos mais lidos, a partir dos contadores `views:<slug>` que o
 * ViewCounter incrementa em cada visita (app/api/views/[slug]).
 *
 * São contagens acumuladas desde que cada artigo existe, por isso favorecem
 * artigos mais antigos; servem para mostrar «o que os leitores mais leem», não
 * uma tendência da semana. Fica em cache 6 horas para a homepage (que é
 * force-dynamic) não ir ao Redis em cada pedido. Se o Redis falhar, devolve []
 * e a secção não aparece.
 */
const contarVisualizacoes = unstable_cache(
  async (slugs: string[]): Promise<Record<string, number>> => {
    const contagens: Record<string, number> = {}
    // MGET em blocos para não fazer um pedido gigante.
    for (let i = 0; i < slugs.length; i += 200) {
      const bloco = slugs.slice(i, i + 200)
      const valores = await redis.mget<(number | string | null)[]>(...bloco.map((s) => `views:${s}`))
      bloco.forEach((slug, j) => {
        const n = Number(valores[j] ?? 0)
        if (Number.isFinite(n) && n > 0) contagens[slug] = n
      })
    }
    return contagens
  },
  ['mais-lidos-v1'],
  { revalidate: 21600 },
)

export async function getMaisLidos(n: number): Promise<ArticleMeta[]> {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return []
  const artigos = getAllArticles()
  try {
    const contagens = await contarVisualizacoes(artigos.map((a) => a.slug))
    return artigos
      .filter((a) => contagens[a.slug])
      .sort((a, b) => contagens[b.slug] - contagens[a.slug])
      .slice(0, n)
  } catch {
    return []
  }
}
