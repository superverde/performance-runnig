'use client'

import { useState } from 'react'
import { ArrowRight, Mail, Lightbulb } from 'lucide-react'

export default function ContactoPage() {
  const [submitted, setSubmitted] = useState(false)
  const [topic, setTopic] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <>
      <section
        className="relative pt-32 pb-24 border-b border-white/5 overflow-hidden"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1920&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center 40%',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#06110c]/97 via-[#06110c]/88 to-[#06110c]/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06110c] via-transparent to-transparent" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className="text-brand-green text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-5">
            Sugestões
          </p>
          <h1
            className="font-display text-white leading-none mb-6"
            style={{ fontSize: 'clamp(3rem, 8vw, 6rem)' }}
          >
            SUGERE UM<br />
            <span className="text-brand-green">TEMA</span>
          </h1>
          <p className="text-white/45 text-base leading-relaxed max-w-lg">
            Há algum tópico sobre corrida, fisiologia ou treino que gostarias de ver abordado?
            Envia a tua sugestão — os temas mais pedidos entram na fila de publicação.
          </p>
        </div>
      </section>

      <div
        className="relative overflow-hidden"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1920&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'scroll',
        }}
      >
        <div className="absolute inset-0 bg-white" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16">
        {submitted ? (
          <div className="text-center py-16 rounded-[20px] border border-[#0a7a55]/20 bg-brand-green/5">
            <Lightbulb size={40} className="text-[#0a7a55] mx-auto mb-4" />
            <h2 className="text-xl font-black mb-2 text-[#14201a]">Sugestão Recebida!</h2>
            <p className="text-[#4c5d54] text-sm max-w-xs mx-auto">
              Obrigado. Vamos analisar o tema e incluí-lo na programação de artigos.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
            <div>
              <label className="block text-xs font-bold text-[#4c5d54] uppercase tracking-widest mb-2">
                Que tema queres ver abordado? *
              </label>
              <textarea
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                rows={4}
                placeholder="Ex: Como melhorar a economia de corrida, Nutrição antes de um ultra trail, Diferenças entre treino de 5km e maratona..."
                className="w-full px-4 py-3 rounded-[20px] bg-white border border-[#dde6df] text-[#14201a] placeholder-[#71837a] text-sm focus:outline-none focus:border-[#0a7a55]/50 transition-all resize-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-brand-green text-black text-sm font-black rounded-full hover:bg-brand-green/90 transition-all hover:scale-105 active:scale-95"
            >
              Enviar Sugestão <ArrowRight size={15} />
            </button>
          </form>
        )}

        <div className="mt-14 pt-8 border-t border-[#dde6df]">
          <p className="text-[#71837a] text-xs font-mono uppercase tracking-widest mb-4">Contacto</p>
          <a
            href="mailto:performance.running0224@gmail.com"
            className="inline-flex items-center gap-3 text-[#4c5d54] hover:text-[#0a7a55] transition-colors text-sm"
          >
            <Mail size={15} />
            performance.running0224@gmail.com
          </a>
        </div>
        </div>
      </div>
    </>
  )
}
