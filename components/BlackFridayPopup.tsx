'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { IRUN_LOJA_LINK, CAMPANHA_IRUN, SEM_PUBLICIDADE, campanhaIrunAtiva } from '@/lib/irun-config'
import { trackedLink } from '@/lib/tracking'
import { podeMostrarPopupNewsletter, popupNewsletterVistoNaSessao } from '@/lib/newsletter-popup'

const CHAVE_VISTO = 'fim-ano-2026-popup-visto'
/** Espera antes de abrir, para não tapar a página à chegada (regra do Google sobre interstitials). */
const ATRASO_MS = 8000
/** Ou abre mais cedo se o visitante já fez scroll de 35% da página. */
const SCROLL_MINIMO = 0.35

/**
 * Pop-up de fim de ano com o banner da campanha da i-Run (até -25% numa seleção de
 * artigos de desporto), a substituir o da Black Friday a 2026-12-02. Regras:
 * - só durante CAMPANHA_IRUN (hora de Lisboa) e nunca em SEM_PUBLICIDADE;
 * - abre uma vez por sessão, depois de 8 s ou de 35% de scroll;
 * - na homepage cede o lugar ao pop-up da newsletter: se esse apareceu (ou vai
 *   aparecer) nesta sessão, este só abre noutra página;
 * - fecha com o X, com Esc ou a clicar fora; botão com tracking e
 *   rel="sponsored", identificado como parceiro.
 */
export function BlackFridayPopup() {
  const pathname = usePathname() || '/'
  const [aberto, setAberto] = useState(false)
  const botaoRef = useRef<HTMLAnchorElement>(null)

  const bloqueada =
    !IRUN_LOJA_LINK || SEM_PUBLICIDADE.some((p) => pathname === p || pathname.startsWith(p + '/'))

  const naHome = pathname === '/'

  const fechar = useCallback(() => setAberto(false), [])

  useEffect(() => {
    if (bloqueada || !campanhaIrunAtiva()) return
    if (naHome && (podeMostrarPopupNewsletter() || popupNewsletterVistoNaSessao())) return
    try {
      if (sessionStorage.getItem(CHAVE_VISTO) === '1') return
    } catch {
      return // sem sessionStorage não conseguimos garantir "uma vez por sessão": não abre
    }

    let feito = false
    const abrir = () => {
      if (feito) return
      feito = true
      try {
        sessionStorage.setItem(CHAVE_VISTO, '1')
      } catch {
        /* ignora */
      }
      setAberto(true)
      limpar()
    }
    const aoScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      if (total > 0 && window.scrollY / total >= SCROLL_MINIMO) abrir()
    }
    const t = window.setTimeout(abrir, ATRASO_MS)
    window.addEventListener('scroll', aoScroll, { passive: true })
    function limpar() {
      window.clearTimeout(t)
      window.removeEventListener('scroll', aoScroll)
    }
    return limpar
  }, [bloqueada, naHome])

  useEffect(() => {
    if (!aberto) return
    botaoRef.current?.focus()
    const aoTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar()
    }
    window.addEventListener('keydown', aoTecla)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', aoTecla)
      document.body.style.overflow = overflow
    }
  }, [aberto, fechar])

  if (!aberto || bloqueada) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={fechar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Fim de ano na i-Run: até -25%"
        className="relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={fechar}
          aria-label="Fechar"
          className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-2 text-white/70 transition-colors hover:bg-white/15 hover:text-white"
        >
          <X size={18} />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element -- imagem estática em /public */}
        <img
          src={CAMPANHA_IRUN.imagem}
          alt="i-Run: até -25% numa seleção de artigos de desporto"
          width={600}
          height={600}
          className="block h-auto w-full"
        />
        <div className="flex flex-col items-center gap-2 bg-[#d9fa85] px-4 py-6">
          <a
            ref={botaoRef}
            href={trackedLink('i-run-fim-ano-popup', IRUN_LOJA_LINK)}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={fechar}
            className="rounded-full bg-white px-7 py-3 text-sm font-black uppercase tracking-wide text-black transition-transform hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            Ver promoção até -25%
          </a>
          <p className="text-[10px] text-black/55">Parceiro i-Run · link de afiliado · até -25% numa seleção de artigos de desporto, ver condições na i-Run</p>
        </div>
      </div>
    </div>
  )
}
