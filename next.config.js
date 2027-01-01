// Artigos repetidos que foram juntos num só: o endereço antigo passa para o que
// ficou. A mesma lista impede o gerador e a fila de voltarem a publicar o tema.
// O destino é o slug de um artigo ou, se começar por «/», o caminho de uma página.
const artigosFundidos = require('./lib/artigos-fundidos.json')

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    const artigos = Object.entries(artigosFundidos).map(([antigo, atual]) => ({
      source: `/blog/${antigo}`,
      destination: atual.startsWith('/') ? atual : `/blog/${atual}`,
      statusCode: 301,
    }))
    return [
      ...artigos,
      // Página de percursos fictícios, retirada a pedido do Pedro (29/12/2026).
      { source: '/reviews', destination: '/consulta', statusCode: 301 },
      // Não há página /servicos e o endereço dava 404; quem procura serviços vai para a consulta.
      { source: '/servicos', destination: '/consulta', statusCode: 301 },
    ]
  },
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
