// Artigos repetidos que foram juntos num só: o endereço antigo passa para o que
// ficou. A mesma lista impede o gerador e a fila de voltarem a publicar o tema.
// O destino é o slug de um artigo ou, se começar por «/», o caminho de uma página.
const artigosFundidos = require('./lib/artigos-fundidos.json')
// Páginas retiradas do site: endereço antigo → página que as substitui.
const paginasRetiradas = require('./lib/paginas-retiradas.json')

// STATIC_EXPORT=1 gera o site como ficheiros estáticos (pasta `out/`) para a
// Cloudflare Pages. Sem a variável (Vercel) nada muda. No export os
// redirecionamentos vão para o ficheiro _redirects (scripts/build-static.mjs).
const staticExport = process.env.STATIC_EXPORT === '1'

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(staticExport
    ? { output: 'export' }
    : {
      async redirects() {
        const artigos = Object.entries(artigosFundidos).map(([antigo, atual]) => ({
          source: `/blog/${antigo}`,
          destination: atual.startsWith('/') ? atual : `/blog/${atual}`,
          statusCode: 301,
        }))
        const paginas = Object.entries(paginasRetiradas).map(([source, destination]) => ({ source, destination, statusCode: 301 }))
        return [...artigos, ...paginas]
      },
      }),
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
