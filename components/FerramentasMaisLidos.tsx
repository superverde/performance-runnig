import Link from 'next/link'
import { ArrowUpRight, Calculator, HeartPulse, Timer, Gauge, Footprints, CalendarDays, ShoppingBag, type LucideIcon } from 'lucide-react'
import type { ArticleMeta } from '@/lib/articles'

/**
 * Ferramentas em destaque + artigos mais lidos na homepage (pedido do Pedro,
 * 2026-12-28). As ferramentas são as páginas que já existem em /ferramentas,
 * /calendario e /equipamento; os mais lidos vêm de lib/mais-lidos.ts e a
 * coluna esconde-se quando não há dados.
 */

export interface TextosFerramentas {
  toolsLabel: string
  toolsTitle: string
  popularLabel: string
  popularTitle: string
  vdot: string
  vdotDesc: string
  zones: string
  zonesDesc: string
  splits: string
  splitsDesc: string
  age: string
  ageDesc: string
  shoes: string
  shoesDesc: string
  calendar: string
  calendarDesc: string
  shoesGuide: string
  shoesGuideDesc: string
}

export function FerramentasMaisLidos({ t, maisLidos }: { t: TextosFerramentas; maisLidos: ArticleMeta[] }) {
  const ferramentas: { href: string; titulo: string; desc: string; Icon: LucideIcon }[] = [
    { href: '/ferramentas', titulo: t.vdot, desc: t.vdotDesc, Icon: Calculator },
    { href: '/ferramentas/zonas-fc', titulo: t.zones, desc: t.zonesDesc, Icon: HeartPulse },
    { href: '/ferramentas/splits', titulo: t.splits, desc: t.splitsDesc, Icon: Timer },
    { href: '/ferramentas/idade', titulo: t.age, desc: t.ageDesc, Icon: Gauge },
    { href: '/ferramentas/comparador-sapatilhas', titulo: t.shoes, desc: t.shoesDesc, Icon: Footprints },
    { href: '/calendario', titulo: t.calendar, desc: t.calendarDesc, Icon: CalendarDays },
    { href: '/equipamento/melhores-sapatilhas', titulo: t.shoesGuide, desc: t.shoesGuideDesc, Icon: ShoppingBag },
  ]

  return (
    <section className="relative py-16 sm:py-20 border-t border-white/5 bg-[#0a0a0a]">
      <div className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-12 ${maisLidos.length ? 'lg:grid-cols-[1.4fr_1fr]' : ''}`}>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-green mb-3 font-mono">{t.toolsLabel}</p>
          <h2 className="font-display text-white leading-none mb-8" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>{t.toolsTitle}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {ferramentas.map(({ href, titulo, desc, Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-start gap-3 rounded-2xl border border-white/10 p-4 hover:border-brand-green/40 transition-colors"
              >
                <Icon size={18} aria-hidden="true" className="text-brand-green shrink-0 mt-0.5" />
                <span>
                  <span className="flex items-center gap-1 text-white font-bold text-sm group-hover:text-brand-green transition-colors">
                    {titulo} <ArrowUpRight size={12} aria-hidden="true" />
                  </span>
                  <span className="block text-white/45 text-xs leading-relaxed mt-0.5">{desc}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        {maisLidos.length > 0 && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-green mb-3 font-mono">{t.popularLabel}</p>
            <h2 className="font-display text-white leading-none mb-8" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>{t.popularTitle}</h2>
            <ol className="space-y-1">
              {maisLidos.map((a, i) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className="group flex gap-4 py-3 border-b border-white/5">
                    <span className="font-display text-brand-green/60 text-2xl leading-none w-8 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                    <span>
                      <span className="block text-white text-sm font-bold leading-snug group-hover:text-brand-green transition-colors">{a.title}</span>
                      <span className="block text-white/35 text-[10px] uppercase tracking-widest mt-1 font-mono">{a.category} · {a.readTime} min</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  )
}
