/**
 * Loader de imagens próprio para o next/image — substitui o otimizador da
 * Vercel (/_next/image), que no plano Hobby só permite 5000 transformações
 * por mês e esgotou a 2026-11-28 (imagens novas começaram a dar erro).
 *
 * Com um loader próprio a Vercel não faz NENHUMA transformação: o next/image
 * continua a gerar srcset responsivo, mas cada URL aponta para um ficheiro
 * já otimizado:
 *   - fotos da pool (/pool-images/<id>.jpg) → variantes WebP pré-geradas em
 *     /pool-images/w<largura>/<id>.webp (scripts/gerar-variantes-pool.py);
 *   - Unsplash → o CDN do próprio Unsplash redimensiona e converte (grátis);
 *   - qualquer outro host → URL original, sem alterações.
 */
import poolVariants from './pool-variants.json'

/** Larguras das variantes geradas. Coincide com images.deviceSizes. */
const VARIANT_WIDTHS = [640, 1080, 1600] as const

const POOL_IDS = new Set<string>(poolVariants as string[])

// Aceita o caminho relativo ou o URL absoluto do próprio domínio.
const POOL_RE = /^(?:https:\/\/(?:www\.)?performancerunning\.pt)?\/pool-images\/([\w-]+)\.jpg$/

interface LoaderParams {
  src: string
  width: number
  quality?: number
}

/** Menor variante que cobre a largura pedida (ou a maior disponível). */
function pickVariant(width: number): number {
  return VARIANT_WIDTHS.find((w) => w >= width) ?? VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1]
}

export default function imageLoader({ src, width, quality }: LoaderParams): string {
  const pool = POOL_RE.exec(src)
  if (pool) {
    const id = pool[1]
    // Foto nova ainda sem variantes geradas → serve o .jpg original.
    if (!POOL_IDS.has(id)) return `/pool-images/${id}.jpg`
    return `/pool-images/w${pickVariant(width)}/${id}.webp`
  }

  if (src.startsWith('https://images.unsplash.com/')) {
    try {
      const url = new URL(src)
      url.searchParams.set('w', String(width))
      url.searchParams.set('q', String(quality ?? 75))
      url.searchParams.set('fm', 'webp')
      url.searchParams.set('fit', 'max')
      return url.toString()
    } catch {
      return src
    }
  }

  return src
}
