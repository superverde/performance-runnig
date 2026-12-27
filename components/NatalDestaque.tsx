import { ArrowUpRight } from 'lucide-react'
import { IRUN_LOJA_LINK, CAMPANHA_IRUN, campanhaIrunAtiva } from '@/lib/irun-config'
import { trackedLink } from '@/lib/tracking'

/**
 * Destaque fixo da campanha de fim de ano da i-Run (homepage, /blog e /equipamento).
 * Só aparece entre CAMPANHA_IRUN.inicio e CAMPANHA_IRUN.fim.
 */
export function NatalDestaque({ className = '' }: { className?: string }) {
  if (!IRUN_LOJA_LINK || !campanhaIrunAtiva()) return null
  return (
    <div className={className}>
      <a
        href={trackedLink('i-run-fim-ano-destaque', IRUN_LOJA_LINK)}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="group block overflow-hidden rounded-2xl border border-white/10 bg-[#d9fa85] text-black sm:flex sm:items-center"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- banner oficial do parceiro */}
        <img src={CAMPANHA_IRUN.imagem} alt="i-Run: até -25% numa seleção de artigos de desporto" width={600} height={600} className="block h-auto w-full sm:w-64 sm:shrink-0" />
        <span className="flex flex-1 flex-wrap items-center justify-between gap-3 px-5 py-4">
          <span className="text-base font-black sm:text-lg">Fim de ano na i-Run: até -25% numa seleção, até 5 de janeiro</span>
          <span className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-xs font-black uppercase tracking-wide text-white">
            Ver promoção <ArrowUpRight size={14} />
          </span>
        </span>
      </a>
      <p className="mt-2 text-right text-[10px] uppercase tracking-widest text-white/40">Parceiro · i-Run · link de afiliado · ver condições na loja</p>
    </div>
  )
}
