import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import {
  ENTREVISTAS_APROVADAS,
  ROTULO_FUNCAO,
  getEntrevistaAprovada,
  type Entrevista,
} from '@/lib/entrevistas'

const SITE_URL = 'https://www.performancerunning.pt'

interface Props {
  params: { slug: string }
}

export function generateStaticParams() {
  return ENTREVISTAS_APROVADAS.map((e) => ({ slug: e.slug }))
}

function tituloDe(e: Entrevista): string {
  return `${e.nome}, ${ROTULO_FUNCAO[e.funcao].toLowerCase()} do ${e.clube} — Vozes dos clubes`
}

function descricaoDe(e: Entrevista): string {
  const primeira = e.apresentacao.split(/\n\s*\n/)[0]?.replace(/\s+/g, ' ').trim() ?? ''
  return primeira.length > 155 ? `${primeira.slice(0, 152).trimEnd()}…` : primeira
}

export function generateMetadata({ params }: Props): Metadata {
  const entrevista = getEntrevistaAprovada(params.slug)
  if (!entrevista) return {}

  const titulo = tituloDe(entrevista)
  const descricao = descricaoDe(entrevista)
  const url = `${SITE_URL}/clubes/entrevistas/${entrevista.slug}`

  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title: titulo,
      description: descricao,
      url,
      images: [entrevista.fotografia?.src ?? '/og.png'],
      ...(entrevista.publicadaEm ? { publishedTime: entrevista.publicadaEm } : {}),
    },
  }
}

function paragrafos(texto: string): string[] {
  return texto
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

const formatarData = (iso: string) =>
  new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(iso),
  )

export default function EntrevistaPage({ params }: Props) {
  const entrevista = getEntrevistaAprovada(params.slug)
  if (!entrevista) notFound()

  const url = `${SITE_URL}/clubes/entrevistas/${entrevista.slug}`
  const funcao = ROTULO_FUNCAO[entrevista.funcao]

  const artigoLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: tituloDe(entrevista),
    description: descricaoDe(entrevista),
    url,
    mainEntityOfPage: url,
    inLanguage: 'pt-PT',
    ...(entrevista.publicadaEm ? { datePublished: entrevista.publicadaEm } : {}),
    ...(entrevista.fotografia
      ? {
          image: entrevista.fotografia.src.startsWith('http')
            ? entrevista.fotografia.src
            : `${SITE_URL}${entrevista.fotografia.src}`,
        }
      : {}),
    about: {
      '@type': 'Person',
      name: entrevista.nome,
      jobTitle: funcao,
      memberOf: { '@type': 'SportsClub', name: entrevista.clube },
    },
    publisher: { '@type': 'Organization', name: 'Performance Running', url: SITE_URL },
  }
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Clubes', item: `${SITE_URL}/clubes` },
      { '@type': 'ListItem', position: 3, name: 'Vozes dos clubes', item: `${SITE_URL}/clubes#vozes-dos-clubes` },
      { '@type': 'ListItem', position: 4, name: entrevista.nome, item: url },
    ],
  }

  return (
    <div className="min-h-screen bg-[#f6f8f5] text-[#14201a]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(artigoLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <section className="bg-[#06110c] pb-14 pt-32">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <Link
            href="/clubes#vozes-dos-clubes"
            className="mb-8 inline-flex items-center gap-1.5 text-sm font-bold text-[#2ee6a8] hover:underline"
          >
            <ArrowLeft size={15} aria-hidden="true" /> Vozes dos clubes
          </Link>
          <p className="mb-3 text-sm font-bold uppercase tracking-wide text-[#2ee6a8]">
            {funcao} · {entrevista.clube}
          </p>
          <h1
            className="mb-5 max-w-4xl font-display leading-none text-white"
            style={{ fontSize: 'clamp(2.5rem, 7vw, 5.5rem)' }}
          >
            {entrevista.nome.toUpperCase()}
          </h1>
          {entrevista.publicadaEm && (
            <p className="text-sm text-white/70">Publicado a {formatarData(entrevista.publicadaEm)}</p>
          )}
        </div>
      </section>

      <article className="mx-auto max-w-[1180px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[760px]">
          {entrevista.fotografia && (
            <figure className="mb-10">
              <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-[#06110c]">
                <Image
                  src={entrevista.fotografia.src}
                  alt={entrevista.fotografia.alt}
                  fill
                  priority
                  sizes="(max-width: 820px) 100vw, 760px"
                  className="object-cover"
                />
              </span>
              {entrevista.fotografia.credito && (
                <figcaption className="mt-2 text-xs text-[#4c5d54]">
                  Fotografia: {entrevista.fotografia.credito}
                </figcaption>
              )}
            </figure>
          )}

          <div className="mb-12 space-y-4 text-lg leading-relaxed text-[#14201a]">
            {paragrafos(entrevista.apresentacao).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <div className="space-y-10">
            {entrevista.perguntas.map((item, i) => (
              <section key={i} aria-labelledby={`pergunta-${i}`}>
                <h2 id={`pergunta-${i}`} className="mb-3 text-xl font-black leading-tight text-[#14201a] sm:text-2xl">
                  {item.pergunta}
                </h2>
                <div className="space-y-4 text-base leading-relaxed text-[#4c5d54] sm:text-lg">
                  {paragrafos(item.resposta).map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <footer className="mt-14 rounded-[20px] border border-[#dde6df] bg-white p-6 sm:p-7">
            <p className="mb-5 text-sm leading-relaxed text-[#4c5d54]">
              Conversa na primeira pessoa, publicada com a aprovação de {entrevista.nome}.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              <Link href="/clubes#vozes-dos-clubes" className="font-bold text-[#0a7a55] hover:underline">
                Todas as Vozes dos clubes
              </Link>
              {entrevista.clubeSlug && (
                <Link href={`/clubes#${entrevista.clubeSlug}`} className="font-bold text-[#0a7a55] hover:underline">
                  Ficha do clube
                </Link>
              )}
            </div>
          </footer>
        </div>
      </article>
    </div>
  )
}
