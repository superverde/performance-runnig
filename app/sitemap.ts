import type { MetadataRoute } from 'next'
import { getAllArticles } from '@/lib/articles'
import { ENTREVISTAS_APROVADAS } from '@/lib/entrevistas'

// Mesma razao do app/blog/page.tsx: sem isto, o sitemap fica congelado com os
// artigos que existiam no ultimo build/deploy em vez de refletir os artigos
// publicados diariamente pelo GitHub Action.
export const dynamic = 'force-dynamic'

const SITE_URL = 'https://www.performancerunning.pt'

const MODALIDADES_SLUGS = [
  'maratona', 'meia-maratona', '10km', '5km',
  'trail-running', 'ultra-trail', 'corrida-montanha', 'meio-fundo',
]

const BLOG_CATEGORIAS = [
  'treino', 'fisiologia', 'nutricao', 'biomecanica',
  'recuperacao', 'psicologia', 'trail-running', 'lesoes', 'vo2max',
  'equipamento',
]

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticles()

  // O Google só usa `lastmod` quando é fiável. Por isso só leva data o que tem
  // uma data real: os artigos e as listas que mudam quando sai um artigo novo.
  // As páginas fixas não a indicam (antes diziam sempre "hoje").
  const dataDe = (a: (typeof articles)[number]) => (a.rawDate ? new Date(a.rawUpdated ?? a.rawDate) : undefined)
  const ultimoArtigo = articles[0]?.rawDate ? new Date(articles[0].rawDate) : undefined
  const slugCategoria = (c: string) =>
    c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')

  const articleUrls: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${SITE_URL}/blog/${article.slug}`,
    lastModified: dataDe(article),
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const modalidadesUrls: MetadataRoute.Sitemap = MODALIDADES_SLUGS.map((slug) => ({
    url: `${SITE_URL}/modalidades/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.85,
  }))

  const categoriaUrls: MetadataRoute.Sitemap = BLOG_CATEGORIAS.map((cat) => ({
    url: `${SITE_URL}/blog/${cat}`,
    lastModified: articles
      .filter((a) => slugCategoria(a.category) === cat && a.rawDate)
      .map((a) => new Date(a.rawDate))[0],
    changeFrequency: 'weekly',
    priority: 0.75,
  }))

  const entrevistaUrls: MetadataRoute.Sitemap = ENTREVISTAS_APROVADAS.map((e) => ({
    url: `${SITE_URL}/clubes/entrevistas/${e.slug}`,
    lastModified: e.publicadaEm ? new Date(e.publicadaEm) : undefined,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  return [
    {
      url: SITE_URL,
      lastModified: ultimoArtigo,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: ultimoArtigo,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/modalidades`,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/metodologias`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/sobre`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/patrocinios`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/equipamento`,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/equipamento/melhores-sapatilhas`,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/calendario`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/clubes`,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/ferramentas`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/ferramentas/idade`,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/ferramentas/comparador-sapatilhas`,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    // Estas duas calculadoras existiam desde 2026-07-13 mas nunca tinham
    // entrado no sitemap — foram construidas precisamente para captar
    // pesquisas e o Google nao tinha como as descobrir a partir daqui.
    {
      url: `${SITE_URL}/ferramentas/zonas-fc`,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/ferramentas/splits`,
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/sobre/autor`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/consulta`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/reviews`,
      changeFrequency: 'monthly',
      priority: 0.65,
    },
    {
      url: `${SITE_URL}/contacto`,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    ...entrevistaUrls,
    ...modalidadesUrls,
    ...categoriaUrls,
    ...articleUrls,
  ]
}
