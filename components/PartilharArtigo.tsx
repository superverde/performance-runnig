'use client'

import { useEffect, useState } from 'react'
import { Check, Facebook, Link2, MessageCircle, Share2 } from 'lucide-react'

/** Marca o canal no link, para o GA4 mostrar de onde vêm as visitas partilhadas. */
function linkPara(url: string, canal: string): string {
  return `${url}?utm_source=${canal}&utm_medium=partilha&utm_campaign=artigo`
}

/**
 * Botões de partilha de um artigo. O WhatsApp e o Facebook são links normais
 * (funcionam sem JavaScript e não carregam scripts de terceiros); a partilha
 * nativa só aparece nos browsers que a têm.
 */
export function PartilharArtigo({ titulo, url }: { titulo: string; url: string }) {
  const [estado, setEstado] = useState<'' | 'copiado' | 'erro'>('')
  const [podePartilhar, setPodePartilhar] = useState(false)

  // Só depois de montar: o servidor não sabe se o browser tem partilha nativa.
  useEffect(() => setPodePartilhar(typeof navigator.share === 'function'), [])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(linkPara(url, 'link'))
      setEstado('copiado')
    } catch {
      setEstado('erro')
    }
  }

  async function partilhar() {
    try {
      await navigator.share({ title: titulo, url: linkPara(url, 'telemovel') })
    } catch (e) {
      // Fechar o menu de partilha não é um erro.
      if (!(e instanceof DOMException && e.name === 'AbortError')) await copiar()
    }
  }

  const botao =
    'inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-bold border border-white/10 bg-white/5 text-white/80 hover:text-white hover:border-brand-green transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-green'

  return (
    <div role="group" aria-label="Partilhar este artigo" className="flex flex-wrap items-center gap-2">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${titulo} ${linkPara(url, 'whatsapp')}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={botao}
      >
        <MessageCircle size={14} aria-hidden="true" /> WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(linkPara(url, 'facebook'))}`}
        target="_blank"
        rel="noopener noreferrer"
        className={botao}
      >
        <Facebook size={14} aria-hidden="true" /> Facebook
      </a>
      <button type="button" onClick={copiar} className={botao}>
        {estado === 'copiado' ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
        {estado === 'copiado' ? 'Link copiado' : 'Copiar link'}
      </button>
      {podePartilhar && (
        <button type="button" onClick={partilhar} className={botao}>
          <Share2 size={14} aria-hidden="true" /> Mais
        </button>
      )}
      <span role="status" className="text-xs text-white/60">
        {estado === 'erro' && 'O browser não deixou copiar.'}
      </span>
    </div>
  )
}
