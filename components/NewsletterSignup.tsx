'use client'

import { useEffect, useState } from 'react'
import { Mail, Zap, ShieldCheck, ClipboardCheck } from 'lucide-react'
import { marcarNewsletterSubscrita } from '@/lib/newsletter-popup'

interface Props {
  variant?: 'hero' | 'inline' | 'footer' | 'popup'
}

const benefits = [
  { icon: ClipboardCheck, text: 'Checklist de prova imprimível, logo ao subscrever' },
  { icon: Zap, text: 'Artigos científicos todas as semanas, em resumo' },
  { icon: ShieldCheck, text: 'Zero spam — cancela com um clique' },
]

/** Íman da newsletter: mostrado no sucesso e enviado no email de boas-vindas (app/api/newsletter). */
const CHECKLIST_URL = '/recursos/checklist-prova'

function LinkChecklist({ className = '' }: { className?: string }) {
  return (
    <a href={CHECKLIST_URL} className={`underline underline-offset-2 hover:text-white ${className}`}>
      Abre já o checklist de prova
    </a>
  )
}

export function NewsletterSignup({ variant = 'inline' }: Props) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'duplicate' | 'error'>('idle')
  const [subscriberCount, setSubscriberCount] = useState<number | null>(null)

  useEffect(() => {
    if (variant !== 'hero') return
    fetch('/api/newsletter/count')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        // só mostra a prova social a partir de um número que reforça
        // confiança — com poucos subscritores o efeito é o oposto
        if (data?.count && data.count >= 50) setSubscriberCount(data.count)
      })
      .catch(() => {})
  }, [variant])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setStatus('loading')

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json()

      if (!res.ok) {
        setStatus('error')
      } else if (data.message === 'already_subscribed') {
        marcarNewsletterSubscrita()
        setStatus('duplicate')
      } else {
        marcarNewsletterSubscrita()
        setStatus('success')
        setEmail('')
      }
    } catch {
      setStatus('error')
    }
  }

  // ─── HERO variant (homepage, secção grande) ───────────────────────────────
  if (variant === 'hero') {
    return (
      <div className="relative w-full max-w-2xl mx-auto">
        {/* glow decorativo atrás do cartão */}
        <div className="absolute -inset-x-10 -inset-y-6 bg-brand-green/8 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-10 sm:p-16 text-center overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-brand-green/10 rounded-full blur-[60px] pointer-events-none" />

          <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-green/10 border border-brand-green/20 mb-6">
            <Mail size={26} className="text-brand-green" />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-green mb-4">
            Newsletter Gratuita
          </p>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter mb-4 leading-none">
            TREINA COM CIÊNCIA.
          </h2>
          <p className="text-white/50 text-base sm:text-lg mb-10 max-w-md mx-auto">
            Os melhores artigos sobre fisiologia, periodização e performance — direto para o teu email. Sem spam, para sempre grátis.
          </p>

          {/* Benefícios */}
          <ul className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 mb-10">
            {benefits.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-white/65 text-sm font-medium">
                <Icon size={18} className="text-brand-green shrink-0" />
                <span>{text}</span>
              </li>
            ))}
          </ul>

          {status === 'success' ? (
            <div className="flex items-center justify-center gap-2 text-brand-green font-bold text-sm">
              <span>✓</span> Subscrito! <LinkChecklist />
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="o.teu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-5 py-4 text-base text-white placeholder-white/25 focus:outline-none focus:border-brand-green/50 transition-colors"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="bg-brand-green text-black font-black text-sm tracking-widest px-7 py-4 rounded-lg hover:bg-white transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  {status === 'loading' ? '...' : 'QUERO RECEBER'}
                </button>
              </form>
              <p className="text-white/35 text-sm mt-4">
                Grátis para sempre. Cancela quando quiseres, num clique.
              </p>
            </>
          )}

          {status === 'duplicate' && (
            <p className="text-white/40 text-xs mt-3">Já estás na lista. Obrigado!</p>
          )}
          {status === 'error' && (
            <p className="text-red-400 text-xs mt-3">Erro. Tenta novamente.</p>
          )}

          {subscriberCount !== null && status !== 'success' && (
            <p className="text-white/30 text-[11px] mt-5 font-mono">
              Junta-te a {subscriberCount.toLocaleString('pt-PT')}+ corredores que já treinam com ciência
            </p>
          )}
        </div>
      </div>
    )
  }

  // ─── INLINE variant (fim de artigos) ─────────────────────────────────────
  if (variant === 'inline') {
    return (
      <div className="border border-white/8 rounded-xl p-6 sm:p-8 bg-white/2">
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-brand-green mb-2">
          Newsletter
        </p>
        <h3 className="text-xl font-black tracking-tight mb-1">
          Mais artigos como este, e o checklist de prova.
        </h3>
        <p className="text-white/40 text-sm mb-4">
          Ciência do treino direto no teu email — grátis, sem spam, cancela quando quiseres.
        </p>

        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 mb-5">
          {benefits.map(({ text }) => (
            <li key={text} className="flex items-center gap-1.5 text-white/45 text-xs">
              <span className="text-brand-green">✓</span> {text}
            </li>
          ))}
        </ul>

        {status === 'success' ? (
          <p className="text-brand-green font-bold text-sm">✓ Subscrito! <LinkChecklist /> (também vai no email).</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              placeholder="o.teu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none focus:border-brand-green/50 transition-colors"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="bg-brand-green text-black font-black text-xs tracking-widest px-5 py-2.5 rounded-lg hover:bg-white transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {status === 'loading' ? '...' : 'SUBSCREVER →'}
            </button>
          </form>
        )}

        {status === 'duplicate' && (
          <p className="text-white/40 text-xs mt-2">Já estás na lista!</p>
        )}
        {status === 'error' && (
          <p className="text-red-400 text-xs mt-2">Erro. Tenta novamente.</p>
        )}
      </div>
    )
  }

  // ─── POPUP variant (pop-up da homepage) ───────────────────────────────────
  if (variant === 'popup') {
    return (
      <div>
        <p className="mb-4 pr-12 text-xs font-bold uppercase tracking-[0.25em] text-brand-green">
          Newsletter gratuita
        </p>
        <h2 id="newsletter-popup-titulo" className="font-display mb-4 text-5xl min-[375px]:text-6xl sm:text-7xl lg:text-8xl">
          Treina com <span className="text-brand-green">ciência.</span>
        </h2>
        {status === 'success' || status === 'duplicate' ? (
          <div role="status">
            <p className="mb-6 text-lg text-white/80">
              {status === 'success'
                ? 'Subscrição feita. O checklist de prova também vai a caminho do teu email.'
                : 'Já estás na lista. Obrigado! Aqui tens o checklist de prova.'}
            </p>
            <a
              href={CHECKLIST_URL}
              className="inline-block rounded-xl bg-brand-green px-8 py-5 text-base font-black text-black transition-colors hover:bg-white"
            >
              Abrir o checklist de prova
            </a>
          </div>
        ) : (
          <>
            <p className="mb-5 max-w-lg text-base leading-relaxed sm:mb-7 sm:text-lg text-white/80">
              Os melhores artigos da semana no teu email, todos os domingos. Ao subscreveres, recebes já o
              checklist de prova: da semana antes até à meta, pronto a imprimir.
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input
                type="email"
                aria-label="O teu email"
                autoComplete="email"
                placeholder="o.teu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-white/25 bg-white/10 px-5 py-4 text-lg text-white sm:py-5 placeholder-white/50 transition-colors focus:border-brand-green focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full rounded-xl bg-brand-green px-8 py-4 text-lg sm:py-5 font-black text-black transition-colors hover:bg-white disabled:opacity-50"
              >
                {status === 'loading' ? 'A subscrever…' : 'Quero receber o checklist'}
              </button>
            </form>
            {status === 'error' && (
              <p role="alert" className="mt-3 text-sm text-red-400">Não foi possível subscrever. Tenta novamente.</p>
            )}
            <p className="mt-4 text-sm text-white/60">
              Grátis e sem spam. Cancelas quando quiseres.{' '}
              <a href="/privacidade" className="underline underline-offset-2 hover:text-white">Privacidade</a>
            </p>
          </>
        )}
      </div>
    )
  }

  // ─── FOOTER variant (faixa larga no topo do rodapé) ───────────────────────
  return (
    <div className="grid items-center gap-8 rounded-3xl border border-brand-green/30 bg-brand-green/[0.06] p-6 sm:p-10 lg:grid-cols-2 lg:gap-12">
      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-green">Newsletter gratuita</p>
        <h2 className="mb-3 text-3xl font-black leading-tight tracking-tight sm:text-4xl">
          Os melhores artigos da semana, no teu email.
        </h2>
        <p className="text-base text-white/70">
          Todos os domingos. Recebes o checklist de prova logo ao subscrever.
        </p>
      </div>
      <div>
        {status === 'success' ? (
          <p role="status" className="text-lg font-bold text-brand-green">✓ Subscrito! <LinkChecklist /></p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              aria-label="O teu email"
              autoComplete="email"
              placeholder="o.teu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="min-w-0 flex-1 rounded-xl border border-white/25 bg-white/10 px-5 py-4 text-base text-white placeholder-white/50 transition-colors focus:border-brand-green focus:outline-none"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="whitespace-nowrap rounded-xl bg-brand-green px-7 py-4 text-base font-black text-black transition-colors hover:bg-white disabled:opacity-50"
            >
              {status === 'loading' ? 'A subscrever…' : 'Subscrever'}
            </button>
          </form>
        )}
        {status === 'duplicate' && <p role="status" className="mt-3 text-sm text-white/70">Já estás na lista!</p>}
        {status === 'error' && <p role="alert" className="mt-3 text-sm text-red-400">Erro. Tenta novamente.</p>}
      </div>
    </div>
  )
}
