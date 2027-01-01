import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Clock, Tag, Calendar, User } from 'lucide-react'
import { getArticleBySlug, getAllSlugs, getAllArticles } from '@/lib/articles'
import { ViewCounter } from '@/components/ViewCounter'
import { BlogClient } from '@/components/BlogClient'
import { PartilharArtigo } from '@/components/PartilharArtigo'
import { NewsletterSignup } from '@/components/NewsletterSignup'
import { ArticleContent } from '@/components/ArticleContent'
import { IrunBloco } from '@/components/IrunBloco'
import { BlackFridayDestaque, BlackFridayBanner } from '@/components/BlackFridayDestaque'
import { BLACK_FRIDAY } from '@/lib/irun-config'
import { produtosIrunPara } from '@/lib/irun'
import { Sondagem } from '@/components/Sondagem'
import { sondagemParaCategoria } from '@/lib/sondagens'
import { getRelacionados } from '@/lib/relacionados'
import { IndiceArtigos } from '@/components/IndiceArtigos'

const SITE_URL = 'https://www.performancerunning.pt'

// Imagens locais em public/pool-images/ (ver lib/images.ts) — antes apontavam
// para images.unsplash.com, que pode remover fotos sem aviso (ver
// [[project_imagens_unsplash_ids_mortos]]). Uma cópia local elimina essa
// dependência.
const poolImg = (id: string) => `${SITE_URL}/pool-images/${id}.jpg`

/* ── CATEGORY MAP ─────────────────────────────────────────────────── */
const CATEGORIAS: Record<string, { label: string; description: string; hero: string }> = {
  treino: {
    label: 'Treino',
    description: 'Metodologias científicas de treino para corrida — periodização, zonas de intensidade, volume semanal e tipos de sessão para todos os níveis.',
    hero: poolImg('photo-1571019614242-c5c5dee9f50b'),
  },
  fisiologia: {
    label: 'Fisiologia',
    description: 'Fisiologia do exercício aplicada à corrida — VO2max, limiar de lactato, adaptações cardiovasculares e metabolismo energético.',
    hero: poolImg('photo-1727094141271-9bea5bc8c757'),
  },
  nutricao: {
    label: 'Nutrição',
    description: 'Nutrição desportiva para corredores — estratégias de hidratação, hidratos de carbono, proteína e suplementação baseadas em evidência científica.',
    hero: poolImg('photo-1490645935967-10de6ba17061'),
  },
  biomecanica: {
    label: 'Biomecânica',
    description: 'Biomecânica da corrida — técnica de passada, economia de corrida, cadência, apoio e como correr de forma mais eficiente e segura.',
    hero: poolImg('photo-1476480862126-209bfaa8edc8'),
  },
  recuperacao: {
    label: 'Recuperação',
    description: 'Recuperação desportiva baseada em ciência — sono, nutrição pós-treino, terapias de recuperação e gestão da fadiga para corredores.',
    hero: poolImg('photo-1544367567-0f2fcb009e0b'),
  },
  psicologia: {
    label: 'Psicologia',
    description: 'Psicologia desportiva para corredores — mentalidade de performance, gestão da dor, motivação e estratégias cognitivas em prova.',
    hero: poolImg('photo-1552674605-db6ffd4facb5'),
  },
  'trail-running': {
    label: 'Trail Running',
    description: 'Tudo sobre trail running — técnica de montanha, preparação para provas de trail, equipamento e gestão de desnível.',
    hero: poolImg('photo-1504025468847-0e438279542c'),
  },
  lesoes: {
    label: 'Lesões',
    description: 'Prevenção e tratamento de lesões em corredores — causas, recuperação, exercícios de reforço e regresso ao treino baseados em evidência.',
    hero: poolImg('photo-1562771379-eafdca7a02f8'),
  },
  vo2max: {
    label: 'VO2max',
    description: 'VO2max — o que é, como se mede, como melhorar e qual a sua relação com a performance em corrida de fundo e trail running.',
    hero: poolImg('photo-1541534741688-6078c6bfb5c5'),
  },
  equipamento: {
    label: 'Equipamento',
    description: 'Guias de compra e comparativos de equipamento de corrida — sapatilhas, relógios GPS, mochilas de trail e acessórios analisados.',
    hero: poolImg('photo-1595950653106-6c9ebd614d3a'),
  },
}

/* OG image per category */
const categoryOgImages: Record<string, string> = {
  'Treino':        poolImg('photo-1571019614242-c5c5dee9f50b'),
  'Fisiologia':    poolImg('photo-1727094141271-9bea5bc8c757'),
  'Biomecânica':   poolImg('photo-1476480862126-209bfaa8edc8'),
  'Nutrição':      poolImg('photo-1490645935967-10de6ba17061'),
  'Recuperação':   poolImg('photo-1544367567-0f2fcb009e0b'),
  'Psicologia':    poolImg('photo-1552674605-db6ffd4facb5'),
  'Trail Running': poolImg('photo-1504025468847-0e438279542c'),
  'Lesões':        poolImg('photo-1562771379-eafdca7a02f8'),
  'VO2max':        poolImg('photo-1541534741688-6078c6bfb5c5'),
  'Equipamento':   poolImg('photo-1595950653106-6c9ebd614d3a'),
}
const defaultOgImage = poolImg('photo-1571008887538-b36bb32f4571')

/**
 * Capa do artigo: a do campo `coverImage` quando é uma foto local da pool,
 * senão a da categoria. Só aceita fotos locais para nunca depender de imagens
 * externas, que podem desaparecer sem aviso.
 */
function capaDoArtigo(article: { category: string; coverImage?: string }): string {
  if (article.coverImage?.startsWith(`${SITE_URL}/pool-images/`)) return article.coverImage
  return categoryOgImages[article.category] ?? defaultOgImage
}

interface Props {
  params: { slug: string }
}

/* ── STATIC PARAMS — article slugs + category slugs ──────────────── */
export async function generateStaticParams() {
  const articleSlugs = getAllSlugs().map((slug) => ({ slug }))
  const categorySlugs = Object.keys(CATEGORIAS).map((cat) => ({ slug: cat }))
  return [...articleSlugs, ...categorySlugs]
}

/* ── SEO ──────────────────────────────────────────────────────────
 * Palavras-chave do artigo: primeiro as do próprio artigo (frontmatter
 * `keyword` + `keywords`), depois a categoria e a marca. Antes de 2026-09-23
 * todos os artigos tinham exatamente a mesma lista genérica. Nota: o Google
 * ignora a meta keywords para ranking — o valor real está em a keyword
 * aparecer no título, descrição, 1.º parágrafo e subtítulos (tratado no
 * gerador). Aqui serve para o schema Article e para outros motores.
 */
function articleKeywords(article: { keyword?: string; keywords?: string[]; category: string }): string[] {
  const lista = [
    article.keyword,
    ...(article.keywords ?? []),
    article.category.toLowerCase(),
    'corrida',
    'performance running',
  ].filter((k): k is string => Boolean(k))
  const vistos = new Set<string>()
  return lista.filter((k) => {
    const chave = k.toLowerCase()
    if (vistos.has(chave)) return false
    vistos.add(chave)
    return true
  })
}

/* ── METADATA ─────────────────────────────────────────────────────── */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // Category page?
  const cat = CATEGORIAS[params.slug]
  if (cat) {
    return {
      title: `Artigos de ${cat.label}`,
      description: cat.description,
      openGraph: {
        title: `${cat.label} — Base de Conhecimento Científico`,
        description: cat.description,
        images: [{ url: cat.hero, width: 1200, height: 630 }],
      },
      alternates: { canonical: `${SITE_URL}/blog/${params.slug}` },
    }
  }

  // Article page
  const article = await getArticleBySlug(params.slug)
  if (!article) return {}

  // Black Friday: pré-visualização própria (campanha i-Run + título) quando o
  // link é partilhado no Facebook, nos grupos e no WhatsApp.
  const ogImage =
    params.slug === BLACK_FRIDAY.artigoSlug
      ? `${SITE_URL}/api/black-friday-imagem?formato=og`
      : capaDoArtigo(article)
  const canonicalUrl = `${SITE_URL}/blog/${params.slug}`

  return {
    title: article.seoTitle ?? article.title,
    description: article.excerpt,
    keywords: articleKeywords(article),
    authors: [{ name: 'Pedro Nunes', url: `${SITE_URL}/sobre/autor` }],
    openGraph: {
      title: article.seoTitle ?? article.title,
      description: article.excerpt,
      type: 'article',
      publishedTime: article.rawDate,
      modifiedTime: article.rawUpdated ?? article.rawDate,
      authors: [`${SITE_URL}/sobre/autor`],
      section: article.category,
      url: canonicalUrl,
      images: [{ url: ogImage, width: 1200, height: 630, alt: article.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.seoTitle ?? article.title,
      description: article.excerpt,
      images: [ogImage],
    },
    alternates: { canonical: canonicalUrl },
  }
}

/* ── PAGE COMPONENT ───────────────────────────────────────────────── */
export default async function BlogSlugPage({ params }: Props) {
  // ── CATEGORY PAGE ──────────────────────────────────────────────────
  const cat = CATEGORIAS[params.slug]
  if (cat) {
    const allArticles = getAllArticles()
    const categoryArticles = allArticles.filter(
      (a) =>
        a.category.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-') === params.slug ||
        a.category.toLowerCase() === cat.label.toLowerCase()
    )

    const catUrl = `${SITE_URL}/blog/${params.slug}`
    const catBreadcrumbLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Arquivo', item: `${SITE_URL}/blog` },
        { '@type': 'ListItem', position: 3, name: cat.label, item: catUrl },
      ],
    }
    const collectionLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${cat.label} — Performance Running`,
      description: cat.description,
      url: catUrl,
      inLanguage: 'pt-PT',
      numberOfItems: categoryArticles.length,
      hasPart: categoryArticles.slice(0, 10).map((a) => ({
        '@type': 'Article',
        headline: a.title,
        url: `${SITE_URL}/blog/${a.slug}`,
        datePublished: a.rawDate,
      })),
    }

    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(catBreadcrumbLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd) }} />
        <BlogClient
          articles={categoryArticles}
          initialCategory={cat.label}
          heroTitle={cat.label}
          heroDescription={cat.description}
          heroBg={cat.hero}
        />
        <IndiceArtigos titulo={`Todos os artigos de ${cat.label}`} artigos={categoryArticles} />
      </>
    )
  }

  // ── ARTICLE PAGE ───────────────────────────────────────────────────
  const article = await getArticleBySlug(params.slug)
  if (!article) notFound()

  const related = getRelacionados(article.slug)

  const ogImage = capaDoArtigo(article)
  // Caminho relativo (mesmo ficheiro local em public/pool-images/) para o
  // <Image> do Next: sem isto, o Next trata o URL absoluto como uma imagem
  // remota e não a passa pelo otimizador (resize + AVIF/WebP automáticos).
  // Ver [[project_blog_lcp_hero_otimizacao]].
  const heroImgSrc = ogImage.replace(SITE_URL, '')
  const canonicalUrl = `${SITE_URL}/blog/${params.slug}`

  const categorySlug = article.category
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '-')

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    image: ogImage,
    datePublished: article.rawDate,
    dateModified: article.rawUpdated ?? article.rawDate,
    author: { '@type': 'Person', name: 'Pedro Nunes', url: `${SITE_URL}/sobre/autor` },
    publisher: {
      '@type': 'Organization',
      name: 'Performance Running',
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/favicon.ico` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
    articleSection: article.category,
    inLanguage: 'pt-PT',
    keywords: articleKeywords(article).join(', '),
    wordCount: article.content.replace(/<[^>]+>/g, '').split(/\s+/).length,
  }

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Arquivo', item: `${SITE_URL}/blog` },
      { '@type': 'ListItem', position: 3, name: article.category, item: `${SITE_URL}/blog/${categorySlug}` },
      { '@type': 'ListItem', position: 4, name: article.title, item: canonicalUrl },
    ],
  }

  // Schema FAQPage — só para artigos que têm `faqs` no frontmatter (gerados
  // a partir de 2026-08-16 em diante, ver scripts/generate-articles.mjs
  // `extractFaqs`). Pedido do Pedro para melhorar o canal "AI Assistant" no
  // GA4: conteúdo em formato pergunta/resposta com este schema é o que os
  // assistentes de IA mais citam quando respondem a perguntas de utilizadores.
  const faqSchema = article.faqs && article.faqs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: article.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  } : null

  return (
    <div className="min-h-screen bg-[#f6f8f5] text-[#14201a]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}

      {/* Black Friday: banner da campanha da i-Run logo no início da página do artigo. */}
      {params.slug === BLACK_FRIDAY.artigoSlug ? (
        <div className="mx-auto max-w-6xl px-4 pt-24 sm:px-6 lg:px-8">
          <BlackFridayBanner />
        </div>
      ) : null}

      {/* ── Hero banner ── */}
      <div className={`relative overflow-hidden bg-[#06110c] text-white ${params.slug === BLACK_FRIDAY.artigoSlug ? 'pt-10' : 'pt-[124px]'}`}>
        <Image
          src={heroImgSrc}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(6,17,12,.94) 0%, rgba(6,17,12,.78) 55%, rgba(6,17,12,.45) 100%)' }} />
        <div className="relative mx-auto max-w-[1180px] px-5">
          {/* Breadcrumbs */}
          <nav aria-label="breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-sm font-bold text-brand-green">
            <Link href="/" className="hover:text-brand-green transition-colors">Início</Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-brand-green transition-colors">Arquivo</Link>
            <span>/</span>
            <Link href={`/blog/${categorySlug}`} className="hover:text-brand-green transition-colors">{article.category}</Link>
            <span>/</span>
            <span className="max-w-[260px] truncate text-[#9fc4b2]">{article.title}</span>
          </nav>
          <div className="mb-4">
            <span className="text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-brand-green">
              {article.category}
            </span>
          </div>
          <h1 className="font-display mb-[18px] mt-3.5 max-w-[20ch] leading-[0.95] text-white" style={{ fontSize: 'clamp(2.6rem, 6vw, 4.6rem)' }}>
            {article.title}
          </h1>
          <p className="max-w-[62ch] text-[1.08rem] leading-[1.65] text-[#cfe3d8]">{article.excerpt}</p>
          <div className="flex flex-wrap items-center gap-3.5 pb-9 pt-5 text-[0.92rem] font-semibold text-[#b9d4c6]">
            <Link href="/sobre/autor" className="flex items-center gap-1.5 hover:text-brand-green transition-colors">
              <User size={11} />Pedro Nunes
            </Link>
            <span className="flex items-center gap-1.5"><Calendar size={11} />{article.date}</span>
            {article.updated && <span>Atualizado a {article.updated}</span>}
            <span className="flex items-center gap-1.5"><Clock size={11} />{article.readTime} min de leitura</span>
            <span className="flex items-center gap-1.5"><Tag size={11} />{article.category}</span>
            <ViewCounter slug={params.slug} />
          </div>
          <div className="pb-9">
            <PartilharArtigo titulo={article.title} url={canonicalUrl} />
          </div>
        </div>
      </div>

      {/* Black Friday: seleção a toda a largura, fora da coluna estreita do texto. */}
      {params.slug === BLACK_FRIDAY.artigoSlug ? <BlackFridayDestaque variante="artigo" /> : null}

      {/* ── Article content ── */}
      <article className="mx-auto max-w-[800px] px-5 pb-[72px] pt-14">
        <ArticleContent
          slug={params.slug}
          originalContent={article.content}
          originalTitle={article.title}
          originalExcerpt={article.excerpt}
          perguntas={article.faqs}
          midSlot={
            produtosIrunPara(article.category, 2, params.slug).length > 0
              ? <IrunBloco categoria={article.category} semente={params.slug} />
              : undefined
          }
        />
        <div className="mt-14">
          <p className="mb-3 font-bold text-[#14201a]">Conheces alguém a quem isto dava jeito?</p>
          <PartilharArtigo titulo={article.title} url={canonicalUrl} />
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#dde6df] pt-8 sm:flex-row sm:items-center">
          <Link href="/blog" className="inline-flex items-center gap-1.5 rounded-full border border-[#dde6df] bg-white px-[26px] py-[15px] font-extrabold text-[#14201a] transition-colors hover:border-[#0a7a55] hover:text-[#0a7a55]">
            <ArrowLeft size={13} /> Ver todos os artigos
          </Link>
          <Link href={`/blog/${categorySlug}`} className="inline-flex items-center gap-2 rounded-full bg-[#06110c] px-[26px] py-[15px] font-extrabold text-white transition-all hover:bg-[#0b1d15]">
            Mais sobre {article.category} →
          </Link>
        </div>

        {/* ── Links internos SEO ── */}
        <div className="mt-10 rounded-[20px] border border-[#dde6df] bg-white p-6">
          <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Explorar mais</p>
          <div className="flex flex-wrap gap-2">
            <Link href={`/blog/${categorySlug}`}
              className="rounded-full border border-[#dde6df] bg-white px-[18px] py-[11px] font-bold text-[#14201a] transition-all hover:border-[#0a7a55] hover:text-[#0a7a55]">
              Arquivo · {article.category}
            </Link>
            <Link href="/metodologias"
              className="rounded-full border border-[#dde6df] bg-white px-[18px] py-[11px] font-bold text-[#14201a] transition-all hover:border-[#0a7a55] hover:text-[#0a7a55]">
              Metodologias de Treino
            </Link>
            <Link href="/consulta"
              className="rounded-full border border-[#dde6df] bg-white px-[18px] py-[11px] font-bold text-[#14201a] transition-all hover:border-[#0a7a55] hover:text-[#0a7a55]">
              Consulta Gratuita com IA
            </Link>
            <Link href="/blog"
              className="rounded-full border border-[#dde6df] bg-white px-[18px] py-[11px] font-bold text-[#14201a] transition-all hover:border-[#0a7a55] hover:text-[#0a7a55]">
              Todos os Artigos
            </Link>
          </div>
        </div>
        {/* ── FAQ ── */}
        {article.faqs && article.faqs.length > 0 && (
          <section className="mt-14 border-t border-[#dde6df] pt-8">
            <p className="mb-6 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Perguntas Frequentes</p>
            <div className="space-y-4" data-traducao="artigo">
              {article.faqs.map((f) => (
                <div key={f.q} className="rounded-[20px] border border-[#dde6df] bg-white p-6">
                  <h3 className="mb-3 font-bold text-[#14201a]">{f.q}</h3>
                  <p className="leading-[1.65] text-[#4c5d54]">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        {/* ── Sondagem: dados originais sobre corredores lusofonos ── */}
        <Sondagem sondagem={sondagemParaCategoria(article.category)} />
      </article>

      {/* ── Newsletter ── */}
      <section className="bg-[#f6f8f5]">
        <div className="mx-auto max-w-[800px] px-5 py-12">
          <NewsletterSignup variant="inline" />
        </div>
      </section>

      {/* ── Artigos relacionados ── */}
      {related.length > 0 && (
        <section className="bg-[#f6f8f5]">
          <div className="mx-auto max-w-[1180px] px-5 py-[72px]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Continua a ler</p>
                <h2 className="font-display leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>Artigos relacionados</h2>
              </div>
              <Link
                href={`/blog/${article.category.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-')}`}
                className="hidden items-center gap-1 font-bold text-[#0a7a55] transition-colors hover:text-[#14201a] sm:inline-flex"
              >
                Ver todos <ArrowRight size={10} />
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel) => (
                <Link key={rel.slug} href={`/blog/${rel.slug}`}
                  className="group flex h-full items-start gap-4 rounded-[20px] border border-[#dde6df] bg-white p-5 transition-all hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)]"
                >
                  <div className="flex-1 min-w-0">
                    <span className="mb-2 inline-block rounded-full bg-[#e2f7ee] px-2.5 py-1 text-[0.72rem] font-extrabold uppercase tracking-[0.1em] text-[#0a7a55]">
                      {rel.category} · {rel.readTime} min
                    </span>
                    <h3 className="line-clamp-3 text-[1.55rem] font-bold leading-[1.25] text-[#14201a] transition-colors group-hover:text-[#0a7a55]">{rel.title}</h3>
                  </div>
                  <ArrowRight size={16} className="mt-1 shrink-0 text-[#71837a] transition-colors group-hover:text-[#0a7a55]" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
