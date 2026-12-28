'use client'

import { useEffect, useState } from 'react'
import { Check, Link2, Share2 } from 'lucide-react'
import { criarLink, type Parametros } from '@/lib/partilha'

/**
 * Botões para partilhar o resultado de uma calculadora. O link abre a mesma
 * calculadora já preenchida e com o resultado à vista (ver lib/partilha.ts).
 */
export function PartilharResultado({ texto, parametros }: { texto: string; parametros: Parametros }) {
  const [estado, setEstado] = useState<'' | 'copiado' | 'erro'>('')
  const [podePartilhar, setPodePartilhar] = useState(false)

  // Só depois de montar: o servidor não sabe se o browser tem partilha nativa.
  useEffect(() => setPodePartilhar(typeof navigator.share === 'function'), [])

  // Um resultado novo invalida a confirmação do anterior.
  useEffect(() => setEstado(''), [texto])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(`${texto} ${criarLink(parametros)}`)
      setEstado('copiado')
    } catch {
      setEstado('erro')
    }
  }

  async function partilhar() {
    try {
      await navigator.share({ title: 'Performance Running', text: texto, url: criarLink(parametros) })
    } catch (e) {
      // Fechar o menu de partilha não é um erro.
      if (!(e instanceof DOMException && e.name === 'AbortError')) await copiar()
    }
  }

  const botao =
    'inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-green'

  return (
    <div className="flex flex-wrap items-center gap-3 pt-1">
      {podePartilhar && (
        <button type="button" onClick={partilhar} className={`${botao} bg-brand-green text-black border-brand-green hover:bg-white`}>
          <Share2 size={14} aria-hidden="true" /> Partilhar resultado
        </button>
      )}
      <button type="button" onClick={copiar} className={`${botao} bg-white/5 text-white/80 border-white/10 hover:text-white hover:border-brand-green`}>
        {estado === 'copiado' ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
        {estado === 'copiado' ? 'Copiado' : 'Copiar resultado e link'}
      </button>
      <span role="status" className="text-xs text-white/60">
        {estado === 'copiado' && 'Já podes colar numa mensagem.'}
        {estado === 'erro' && 'O browser não deixou copiar. Tenta noutro browser.'}
      </span>
    </div>
  )
}
