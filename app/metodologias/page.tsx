import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import EstudosReferidos from '@/components/EstudosReferidos'
import { JOVENS_ATLETAS, MODALIDADES, NOTA_ESTUDOS, type Modalidade } from '@/lib/modalidades'

export const metadata: Metadata = {
  title: 'Metodologias de Treino',
  description:
    'Metodologias científicas de treino para 5km, 10km, Meia Maratona, Maratona, Trail Running, Ultra Trail e mais. Fisiologia do exercício aplicada à corrida.',
  alternates: { canonical: 'https://www.performancerunning.pt/metodologias' },
}

const modalities: Modalidade[] = [...MODALIDADES, JOVENS_ATLETAS]

export default function MethodologiesPage() {
  return (
    <>
      {/* Hero */}
      <section
        className="relative pt-32 pb-20 overflow-hidden"
        style={{
          backgroundImage: 'url(https://www.performancerunning.pt/pool-images/photo-1504025468847-0e438279542c.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center 30%',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#06110c]/90 via-[#06110c]/82 to-[#06110c]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06110c]/60 to-transparent" />
        {/* Green ambient */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[100px] bg-brand-green/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-brand-green text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-5">
            METODOLOGIAS
          </p>
          <h1
            className="font-display text-white leading-none mb-6"
            style={{ fontSize: 'clamp(3rem, 8vw, 6rem)' }}
          >
            TREINO CIENTÍFICO<br />
            <span className="text-brand-green">PARA CADA DISTÂNCIA</span>
          </h1>
          <p className="text-white/50 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Da pista ao ultra trail — cada modalidade tem a sua fisiologia, zonas de intensidade
            e estratégia de treino. Aqui encontras a base científica para treinar de forma inteligente.
          </p>
        </div>
      </section>

      {/* Nav de modalidades */}
      <nav className="sticky top-16 z-40 bg-white backdrop-blur border-b border-[#dde6df] overflow-x-auto">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 py-3">
            {modalities.map((m) => (
              <a
                key={m.id}
                href={`#${m.id}`}
                className="whitespace-nowrap px-3 py-1.5 text-xs text-[#14201a] hover:text-[#0a7a55] hover:bg-[#e2f7ee] rounded-md transition-colors font-medium"
              >
                {m.name}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* Sections */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 space-y-24">
        {modalities.map((m) => (
          <section key={m.id} id={m.id} className="scroll-mt-32">
            {/* Header */}
            <div
              className="relative rounded-[20px] overflow-hidden border border-[#dde6df] mb-8"
              style={{
                backgroundImage: `url(${m.img})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#f6f8f5]/95 via-[#f6f8f5]/92 to-[#f6f8f5]/88" />
              <div className="relative p-8 sm:p-10">
                <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest text-[#0a7a55] border border-[#0a7a55]/30 bg-brand-green/10 mb-4">
                  {m.tag}
                </span>
                <h2
                  className="font-display text-[#14201a] leading-none mb-2"
                  style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}
                >
                  {m.name}
                </h2>
                <p className="text-[#0a7a55] font-semibold text-sm sm:text-base">{m.headline}</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-white/75 leading-relaxed mb-8 text-base">{m.description}</p>

            {/* Grid: fisiologia + zonas + treinos + erros */}
            <div className="grid sm:grid-cols-2 gap-5">
              {/* Fisiologia */}
              <div className="p-5 rounded-lg border border-[#dde6df] bg-white">
                <h3 className="text-xs font-mono font-bold tracking-widest text-[#0a7a55] uppercase mb-3">
                  FISIOLOGIA
                </h3>
                <p className="text-sm text-[#14201a] leading-relaxed">{m.physiology}</p>
              </div>

              {/* Zonas */}
              <div className="p-5 rounded-lg border border-[#dde6df] bg-white">
                <h3 className="text-xs font-mono font-bold tracking-widest text-[#0a7a55] uppercase mb-3">
                  ZONAS DE INTENSIDADE
                </h3>
                <ul className="space-y-2">
                  {m.zones.map((z) => (
                    <li key={z} className="text-sm text-[#14201a] flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-green shrink-0" />
                      {z}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Treinos */}
              <div className="p-5 rounded-lg border border-[#dde6df] bg-white">
                <h3 className="text-xs font-mono font-bold tracking-widest text-[#0a7a55] uppercase mb-3">
                  TIPOS DE TREINO
                </h3>
                <ul className="space-y-2">
                  {m.trainings.map((t) => (
                    <li key={t} className="text-sm text-[#14201a] flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-green shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 pt-4 border-t border-[#dde6df] text-xs text-[#14201a]">
                  <span className="text-[#14201a] font-semibold">Volume: </span>
                  {m.volume}
                </div>
              </div>

              {/* Erros comuns */}
              <div className="p-5 rounded-lg border border-[#dde6df] bg-white">
                <h3 className="text-xs font-mono font-bold tracking-widest text-red-400 uppercase mb-3">
                  ERROS COMUNS
                </h3>
                <ul className="space-y-2">
                  {m.errors.map((e) => (
                    <li key={e} className="text-sm text-[#14201a] flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                      {e}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5">
              <EstudosReferidos ids={m.refs} nota={NOTA_ESTUDOS} />
            </div>
          </section>
        ))}
      </div>

      {/* CTA — a foto anterior (photo-1590012314607) era, confirmado
          visualmente na sessão de correção da homepage, uma cerimónia de
          formatura académica, sem nenhuma relação com corrida. Trocada
          pela mesma foto já confirmada e usada no CTA final da homepage
          (corredores em silhueta ao pôr do sol). */}
      <section
        className="relative py-24 overflow-hidden"
        style={{
          backgroundImage: 'url(https://www.performancerunning.pt/pool-images/photo-1513593771513-7b58b6c4af38.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[#f6f8f5]/95 via-[#f6f8f5]/88 to-[#f6f8f5]/90" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[150px] bg-brand-green/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="relative mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-5">Coaching Online</p>
          <h2
            className="font-display text-[#14201a] leading-none mb-6"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)' }}
          >
            QUERES UM PLANO<br />
            <span className="text-[#0a7a55]">PERSONALIZADO?</span>
          </h2>
          <p className="text-[#4c5d54] mb-10 text-sm leading-relaxed">
            Coaching online com base na tua fisiologia, disponibilidade e objetivos.
          </p>
          <Link
            href="/contacto"
            className="inline-flex items-center gap-2 px-8 py-4 bg-brand-green text-black font-black rounded-full hover:bg-[#e2f7ee] transition-all hover:gap-3 text-sm"
          >
            Contactar Treinador <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </>
  )
}
