'use client'

import { Printer } from 'lucide-react'

/** Botão para imprimir ou guardar o checklist em PDF (diálogo de impressão do browser). */
export function BotaoImprimir() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-brand-green text-black text-xs font-black uppercase tracking-widest hover:bg-[#e2f7ee] transition-colors print:hidden"
    >
      <Printer size={14} aria-hidden="true" /> Imprimir ou guardar em PDF
    </button>
  )
}
