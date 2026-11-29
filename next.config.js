/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Desde 2026-11-29 o otimizador da Vercel (/_next/image) não é usado:
    // o plano Hobby só dá 5000 transformações/mês e esgotou. O loader próprio
    // aponta para ficheiros já otimizados (variantes WebP da pool, CDN do
    // Unsplash) — zero transformações na Vercel. Ver lib/image-loader.ts.
    //
    // Isto também fecha o antigo `remotePatterns: [{ hostname: '**' }]`, que
    // deixava qualquer pessoa usar /_next/image do site para otimizar imagens
    // de qualquer host e gastar a quota.
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
    // Têm de coincidir com VARIANT_WIDTHS (lib/image-loader.ts) e WIDTHS
    // (scripts/gerar-variantes-pool.py).
    deviceSizes: [640, 1080, 1600],
    imageSizes: [320],
  },
}

module.exports = nextConfig
