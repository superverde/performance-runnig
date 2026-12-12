import { ArrowUpRight } from 'lucide-react'
import { IRUN_LOJA_LINK, NATAL_IRUN, natalIrunAtivo } from '@/lib/irun-config'
import { trackedLink } from '@/lib/tracking'

/**
 * Destaque fixo da campanha de Natal da i-Run (homepage, /blog e /equipamento).
 * Só aparece entre NATAL_IRUN.inicio e NATAL_IRUN.fim.
 */
export function NatalDestaque({ className = '' }: { className?: string }) {
  if (!IRUN_LOJA_LINK || !natalIrunAtivo()) return null
  return (
    <div className={className}>
      <a
        href={trackedLink('i-run-natal-destaque', IRUN_LOJA_LINK)}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="group block overflow-hidden rounded-2xl border border-white/10 bg-[#d9fa85] text-black"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- banner oficial do parceiro */}
        <img src={NATAL_IRUN.imagem} alt="i-Run: até -25% numa seleção de calçado e roupa" width={1370} height={293} className="block h-auto w-full" />
        <span className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <span className="text-base font-black sm:text-lg">Promoção de Natal na i-Run: até -25% numa seleção, até 23 de dezembro</span>
          <span className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-xs font-black uppercase tracking-wide text-white">
            Ver promoção <ArrowUpRight size={14} />
          </span>
        </span>
      </a>
      <p className="mt-2 text-right text-[10px] uppercase tracking-widest text-white/40">Parceiro · i-Run · link de afiliado · ver condições na loja</p>
    </div>
  )
}
