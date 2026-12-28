'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { NewsletterSignup } from '@/components/NewsletterSignup'
import { marcarPopupNewsletterVisto, podeMostrarPopupNewsletter } from '@/lib/newsletter-popup'

/** Só o tempo de a página aparecer por trás. */
const ATRASO_MS = 600

/**
 * Pop-up grande da newsletter, logo à chegada à homepage (pedido do Pedro,
 * 2026-12-28). Não volta a abrir a quem subscreveu e faz uma pausa de 7 dias
 * para quem fechou (lib/newsletter-popup.ts). Usa <dialog> nativo, que já
 * trata do Esc, de prender o foco e de esconder o resto da página aos
 * leitores de ecrã.
 */
export function NewsletterPopup() {
  const [aberto, setAberto] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!podeMostrarPopupNewsletter()) return
    const t = window.setTimeout(() => {
      marcarPopupNewsletterVisto()
      setAberto(true)
    }, ATRASO_MS)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!aberto || !dialog) return
    dialog.showModal()
    // Foco no próprio diálogo e não no email, para não abrir o teclado no telemóvel.
    dialog.focus()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [aberto])

  if (!aberto) return null

  const fechar = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby="newsletter-popup-titulo"
      onClose={() => setAberto(false)}
      onClick={(e) => {
        if (e.target === e.currentTarget) fechar()
      }}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-5xl overflow-y-auto overscroll-contain rounded-3xl border border-white/15 bg-[#0d0d0d] font-sans text-white shadow-2xl outline-none backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      <div className="relative grid md:min-h-[600px] md:grid-cols-[2fr_3fr]">
        <button
          type="button"
          onClick={fechar}
          aria-label="Fechar"
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
        >
          <X size={20} />
        </button>
        <div className="relative hidden md:block">
          <Image
            src="/pool-images/photo-1513593771513-7b58b6c4af38.jpg"
            alt=""
            fill
            sizes="(max-width: 767px) 1px, 420px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0d0d0d]" />
        </div>
        <div className="flex flex-col justify-center px-6 py-7 sm:px-12 sm:py-14">
          <NewsletterSignup variant="popup" />
        </div>
      </div>
    </dialog>
  )
}
