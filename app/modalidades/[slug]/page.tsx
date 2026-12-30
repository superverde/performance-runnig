import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { getAllArticles } from '@/lib/articles'
import EstudosReferidos from '@/components/EstudosReferidos'
import { MODALIDADES, NOTA_ESTUDOS } from '@/lib/modalidades'

const SITE_URL = 'https://www.performancerunning.pt'

interface Props {
  params: { slug: string }
}

export function generateStaticParams() {
  return MODALIDADES.map((m) => ({ slug: m.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = MODALIDADES.find((x) => x.id === params.slug)
  if (!m) return {}
  return {
    title: m.seoTitle,
    description: m.seoDescription,
    openGraph: {
      title: m.seoTitle,
      description: m.seoDescription,
      images: [{ url: m.img, width: 1200, height: 630 }],
    },
    alternates: { canonical: `${SITE_URL}/modalidades/${m.id}` },
  }
}

export default function ModalidadePage({ params }: Props) {
  const m = MODALIDADES.find((x) => x.id === params.slug)
  if (!m) notFound()

  // <Image> do Next: caminho relativo para o next/image otimizar o ficheiro local
  // em vez de o tratar como URL remota (o mesmo padrão de app/blog/[slug]/page.tsx)
  const heroImgSrc = m.img.replace(SITE_URL, '')

  const related = getAllArticles()
    .filter((a) => a.category === m.category)
    .slice(0, 4)

  // JSON-LD FAQ schema
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: m.faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <div className="min-h-screen bg-[#f6f8f5] text-[#14201a]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      {/* ── HERO ── */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <Image
          src={heroImgSrc}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: 'center 30%' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06110c]/95 via-[#06110c]/85 to-[#06110c]/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06110c] via-transparent to-transparent" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link href="/modalidades" className="inline-flex items-center gap-1.5 text-[11px] text-white/35 hover:text-brand-green transition-colors mb-8 font-mono uppercase tracking-widest">
            <ArrowLeft size={11} /> Todas as Modalidades
          </Link>
          <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest text-brand-green border border-brand-green/25 bg-brand-green/10 mb-5">
            {m.tag}
          </span>
          <h1 className="font-display text-white leading-none mb-4" style={{ fontSize: 'clamp(3.5rem, 10vw, 7rem)' }}>
            {m.name.toUpperCase()}
          </h1>
          <p className="text-brand-green font-semibold text-lg mb-4">{m.headline}</p>
          <p className="text-white/50 text-sm leading-relaxed max-w-2xl">{m.seoDescription}</p>
        </div>
      </section>

      {/* ── CONTEÚDO PRINCIPAL ── */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 space-y-16">

        {/* Introdução */}
        <section>
          <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.25em] uppercase mb-4">Visão Geral</p>
          <p className="text-[#4c5d54] leading-relaxed text-base">{m.intro}</p>
        </section>

        {/* Fisiologia */}
        <section className="bg-[#f6f8f5] relative rounded-[20px] overflow-hidden border border-[#dde6df]">
          <Image
            src={heroImgSrc}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[#f6f8f5]" />
          <div className="relative p-8">
            <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.25em] uppercase mb-3">Fisiologia</p>
            <h2 className="font-display text-[#14201a] text-3xl leading-none mb-4">BASE CIENTÍFICA</h2>
            <p className="text-[#4c5d54] leading-relaxed">{m.physiology}</p>
          </div>
        </section>

        {/* Grid: zonas + treinos */}
        <div className="grid sm:grid-cols-2 gap-5">
          <section className="bg-[#f6f8f5] p-6 rounded-[20px] border border-[#dde6df] bg-white">
            <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.25em] uppercase mb-4">Zonas de Intensidade</p>
            <ul className="space-y-3">
              {m.zones.map((z) => (
                <li key={z} className="flex items-start gap-2.5 text-sm text-[#4c5d54]">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-green shrink-0" />
                  {z}
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-[#f6f8f5] p-6 rounded-[20px] border border-[#dde6df] bg-white">
            <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.25em] uppercase mb-4">Tipos de Treino</p>
            <ul className="space-y-3">
              {m.trainings.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-sm text-[#4c5d54]">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-green shrink-0" />
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-5 pt-4 border-t border-[#dde6df] text-xs text-[#4c5d54]">
              <span className="text-[#4c5d54] font-semibold">Volume: </span>{m.volume}
            </div>
          </section>

          {/* Erros comuns */}
          <section className="bg-[#f6f8f5] p-6 rounded-[20px] border border-red-500/10 bg-red-500/[0.02] sm:col-span-2">
            <p className="text-red-400 text-[10px] font-mono font-bold tracking-[0.25em] uppercase mb-4">Erros Comuns</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {m.errors.map((e) => (
                <div key={e} className="flex items-start gap-2.5 text-sm text-[#4c5d54]">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                  {e}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* FAQ */}
        {m.faq.length > 0 && (
          <section>
            <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.25em] uppercase mb-6">Perguntas Frequentes</p>
            <div className="space-y-4">
              {m.faq.map((f) => (
                <div key={f.q} className="p-6 rounded-[20px] border border-[#dde6df] bg-white">
                  <h3 className="text-[#14201a] font-bold text-sm mb-3">{f.q}</h3>
                  <p className="text-[#4c5d54] text-sm leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Estudos em que a página assenta */}
        <section>
          <EstudosReferidos ids={m.refs} nota={NOTA_ESTUDOS} />
        </section>

        {/* Artigos relacionados */}
        {related.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.25em] uppercase mb-1">Aprofunda o Conhecimento</p>
                <h2 className="font-display text-[#14201a] text-3xl leading-none">ARTIGOS RELACIONADOS</h2>
              </div>
              <Link href="/blog" className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-[#71837a] hover:text-[#0a7a55] transition-colors uppercase tracking-widest">
                Ver todos <ArrowRight size={10} />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {related.map((a) => (
                <Link key={a.slug} href={`/blog/${a.slug}`}
                  className="group flex items-start gap-4 p-4 rounded-[20px] border border-[#dde6df] hover:border-[#0a7a55]/20 bg-white hover:bg-brand-green/[0.03] transition-all"
                >
                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] font-mono text-[#0a7a55] uppercase tracking-wider block mb-1">
                      {a.category} · {a.readTime} min
                    </span>
                    <h3 className="text-sm font-bold text-[#4c5d54] group-hover:text-[#0a7a55] transition-colors leading-snug line-clamp-2">{a.title}</h3>
                  </div>
                  <ArrowRight size={13} className="text-[#71837a] group-hover:text-[#0a7a55] transition-colors shrink-0 mt-0.5" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Nav para outras modalidades */}
        <section className="bg-[#f6f8f5] pt-8 border-t border-[#dde6df]">
          <Link href="/modalidades" className="inline-flex items-center gap-2 text-sm text-[#71837a] hover:text-[#0a7a55] transition-colors font-medium">
            <ArrowLeft size={13} /> Ver todas as modalidades
          </Link>
        </section>
      </div>
    </div>
  )
}
