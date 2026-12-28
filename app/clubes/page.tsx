import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import { CLUBES } from '@/lib/clubes'

const SITE_URL = 'https://www.performancerunning.pt'
const TITULO = 'Clubes de Corrida e Atletismo em Portugal'
const DESCRICAO =
  'Encontra um clube de corrida ou atletismo em Portugal: localidade, treinos publicados, inscrições e ligação ao contacto oficial de cada clube.'

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  alternates: { canonical: `${SITE_URL}/clubes` },
  openGraph: { title: TITULO, description: DESCRICAO, url: `${SITE_URL}/clubes`, images: ['/og.png'] },
}

const formatarData = (iso: string) =>
  new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso))

export default function ClubesPage() {
  const listaLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: TITULO,
    itemListElement: CLUBES.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'SportsClub',
        name: c.nome,
        url: c.site.url,
        address: { '@type': 'PostalAddress', addressLocality: c.localidade, addressRegion: c.distrito, addressCountry: 'PT' },
      },
    })),
  }
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Clubes', item: `${SITE_URL}/clubes` },
    ],
  }

  return (
    <div className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listaLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <section className="relative pt-32 pb-16 overflow-hidden">
        <Image
          src="/pool-images/photo-1552674605-db6ffd4facb5.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/85 to-black/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-white leading-none mb-5 max-w-4xl" style={{ fontSize: 'clamp(2.75rem, 8vw, 6.5rem)' }}>
            CLUBES DE CORRIDA EM PORTUGAL
          </h1>
          <p className="text-white/75 text-base leading-relaxed max-w-2xl">
            Treinar com um clube dá-te companhia, orientação e um horário para cumprir. Aqui encontras clubes de corrida e
            atletismo, com ligação direta ao contacto oficial de cada um.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12" aria-label="Lista de clubes">
        <ul className="grid md:grid-cols-2 gap-5">
          {CLUBES.map((c) => (
            <li key={c.slug} id={c.slug} className="scroll-mt-28 flex flex-col rounded-2xl border border-white/10 bg-brand-gray p-6 sm:p-7">
              <p className="flex items-center gap-1.5 text-sm text-brand-green mb-2">
                <MapPin size={14} aria-hidden="true" />
                {c.localidade}
              </p>
              <h2 className="text-white text-xl sm:text-2xl font-black leading-tight mb-3">{c.nome}</h2>
              <p className="text-white/75 text-base leading-relaxed mb-5">{c.descricao}</p>

              {c.treinos && (
                <div className="mb-5">
                  <h3 className="text-white font-bold mb-2">Treinos</h3>
                  <dl className="space-y-2 text-[15px]">
                    {c.treinos.map((t) => (
                      <div key={t.grupo}>
                        <dt className="text-white/90">{t.grupo}</dt>
                        <dd className="text-white/65">{t.horario}</dd>
                      </div>
                    ))}
                  </dl>
                  {c.localTreino && <p className="mt-2 text-[15px] text-white/65">{c.localTreino}</p>}
                </div>
              )}

              <h3 className="text-white font-bold mb-1">Inscrições e contacto</h3>
              <p className="text-white/70 text-[15px] leading-relaxed mb-6">{c.inscricao}</p>

              <div className="mt-auto">
                <a
                  href={c.site.url}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${c.site.rotulo}: ${c.nome} (abre noutro separador)`}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-brand-green text-black text-sm font-bold hover:bg-white transition-colors"
                >
                  {c.site.rotulo}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <p className="mt-4 text-xs text-white/55">
                  Fonte:{' '}
                  <a href={c.fonte.url} target="_blank" rel="noopener" className="underline hover:text-white">
                    {c.fonte.rotulo}
                  </a>
                  , consultada a {formatarData(c.verificadoEm)}.
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-white/60">
          Os horários podem mudar ao longo da época. Confirma sempre com o clube antes de ires ao primeiro treino.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-2xl border border-brand-green/30 p-6 sm:p-10">
          <h2 className="text-white text-2xl sm:text-3xl font-black mb-3">O teu clube não está aqui?</h2>
          <p className="text-white/75 leading-relaxed max-w-2xl mb-6">
            A ficha é gratuita. Envia-nos o nome do clube, a localidade, os dias de treino e o contacto oficial. Também
            corrigimos ou retiramos uma ficha a pedido do clube.
          </p>
          <a
            href="mailto:performance.running0224@gmail.com?subject=Ficha%20de%20clube"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-green text-black font-bold hover:bg-white transition-colors"
          >
            Adicionar ou corrigir um clube <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>

        <nav className="mt-10 flex flex-wrap gap-x-6 gap-y-3" aria-label="Páginas relacionadas">
          <Link href="/calendario" className="text-brand-green hover:underline">Calendário de provas</Link>
          <Link href="/ferramentas" className="text-brand-green hover:underline">Calculadoras de treino</Link>
          <Link href="/modalidades" className="text-brand-green hover:underline">Guias por distância</Link>
        </nav>
      </section>
    </div>
  )
}
