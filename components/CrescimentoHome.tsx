'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, CalendarDays, Calculator, ClipboardCheck, Footprints, Users, Share2, Check, UserRound } from 'lucide-react'

/**
 * Faixa de crescimento na homepage (pedido do Pedro, 2026-12-28):
 * ligações internas visuais para as páginas que trazem visitas recorrentes
 * (calendário 2027, melhores sapatilhas, calculadoras) e para o lead magnet
 * gratuito (checklist de prova), sem pop-up. Inclui partilha simples.
 * Só visual/navegação — SEO, títulos e artigos ficam para o Claude.
 */

const atalhos = [
  {
    href: '/calendario',
    titulo: 'Calendário de provas 2027',
    desc: 'Maratonas, meias e trails confirmados em Portugal e lá fora.',
    Icon: CalendarDays,
  },
  {
    href: '/equipamento/melhores-sapatilhas',
    titulo: 'Melhores sapatilhas',
    desc: 'Treino diário, prova, trail e custo-benefício, com imagens.',
    Icon: Footprints,
  },
  {
    href: '/ferramentas',
    titulo: 'Calculadoras gratuitas',
    desc: 'VDOT, zonas de FC, splits e previsão de tempo de prova.',
    Icon: Calculator,
  },
  {
    href: '/clubes',
    titulo: 'Clubes de corrida',
    desc: 'Clubes de atletismo e corrida em Portugal, com contactos verificados.',
    Icon: Users,
  },
  {
    href: '/perfil',
    titulo: 'A minha área de corredor',
    desc: 'Recordes, VDOT, classificação por idade e objetivos. Sem registo.',
    Icon: UserRound,
  },
  {
    href: '/recursos/checklist-prova',
    titulo: 'Checklist de prova grátis',
    desc: 'Da semana antes até à meta, pronto a imprimir. Sem spam.',
    Icon: ClipboardCheck,
  },
]

export function CrescimentoHome() {
  const [copiado, setCopiado] = useState(false)
  const url = 'https://www.performancerunning.pt'
  const texto = 'Performance Running — treino de corrida com ciência, calendário 2027 e calculadoras gratuitas'

  async function partilhar() {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: 'Performance Running', text: texto, url })
        return
      } catch {
        /* utilizador cancelou ou não suportado: cai para copiar */
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2500)
    } catch {
      /* sem clipboard: nada a fazer */
    }
  }

  return (
    <section className="bg-[#f6f8f5] pb-[72px]">
      <div className="mx-auto max-w-[1180px] px-5">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">
              Mais visitado
            </p>
            <h2 className="font-display leading-none text-[#14201a]" style={{ fontSize: 'clamp(2rem, 4.5vw, 3rem)' }}>
              Começa pelo que interessa
            </h2>
          </div>
          <button
            type="button"
            onClick={partilhar}
            className="inline-flex items-center gap-2 rounded-full border border-[#dde6df] bg-white px-5 py-2.5 text-sm font-extrabold text-[#14201a] transition-colors hover:border-[#0a7a55] hover:text-[#0a7a55]"
          >
            {copiado ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />}
            {copiado ? 'Ligação copiada' : 'Partilhar o site'}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {atalhos.map(({ href, titulo, desc, Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col gap-2 rounded-[20px] border border-[#dde6df] bg-white p-6 transition-all hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)]"
            >
              <Icon size={22} aria-hidden="true" className="text-[#0a7a55]" />
              <span className="flex items-center gap-1.5 font-bold leading-snug text-[#14201a] group-hover:text-[#0a7a55]">
                {titulo} <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="text-sm leading-[1.6] text-[#4c5d54]">{desc}</span>
            </Link>
          ))}
        </div>

        <p className="mt-5 text-sm text-[#4c5d54]">
          Queres isto no email? A newsletter é gratuita, uma vez por semana, e traz o{' '}
          <Link href="/recursos/checklist-prova" className="font-bold text-[#0a7a55] underline-offset-2 hover:underline">
            checklist de prova
          </Link>{' '}
          logo ao subscrever — está no fim desta página, sem pop-ups.
        </p>
      </div>
    </section>
  )
}
