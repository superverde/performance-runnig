import type { ReactNode } from 'react'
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
  toolsLabel: ReactNode
  toolsTitle: ReactNode
  popularLabel: ReactNode
  popularTitle: ReactNode
  vdot: ReactNode
  vdotDesc: ReactNode
  zones: ReactNode
  zonesDesc: ReactNode
  splits: ReactNode
  splitsDesc: ReactNode
  age: ReactNode
  ageDesc: ReactNode
  shoes: ReactNode
  shoesDesc: ReactNode
  calendar: ReactNode
  calendarDesc: ReactNode
  shoesGuide: ReactNode
  shoesGuideDesc: ReactNode
}

export function FerramentasMaisLidos({ t, maisLidos }: { t: TextosFerramentas; maisLidos: ArticleMeta[] }) {
  const ferramentas: { href: string; titulo: ReactNode; desc: ReactNode; Icon: LucideIcon }[] = [
    { href: '/ferramentas', titulo: t.vdot, desc: t.vdotDesc, Icon: Calculator },
    { href: '/ferramentas/zonas-fc', titulo: t.zones, desc: t.zonesDesc, Icon: HeartPulse },
    { href: '/ferramentas/splits', titulo: t.splits, desc: t.splitsDesc, Icon: Timer },
    { href: '/ferramentas/idade', titulo: t.age, desc: t.ageDesc, Icon: Gauge },
    { href: '/ferramentas/comparador-sapatilhas', titulo: t.shoes, desc: t.shoesDesc, Icon: Footprints },
    { href: '/calendario', titulo: t.calendar, desc: t.calendarDesc, Icon: CalendarDays },
    { href: '/equipamento/melhores-sapatilhas', titulo: t.shoesGuide, desc: t.shoesGuideDesc, Icon: ShoppingBag },
  ]

  return (
    <section className="relative bg-[#06110c] py-[72px] text-white">
      <div className={`mx-auto max-w-[1180px] px-5 grid gap-12 ${maisLidos.length ? 'lg:grid-cols-[1.4fr_1fr]' : ''}`}>
        <div>
          <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-brand-green">{t.toolsLabel}</p>
          <h2 className="font-display text-white leading-none mb-8" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>{t.toolsTitle}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {ferramentas.map(({ href, titulo, desc, Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-start gap-3 rounded-[20px] border border-white/[0.14] bg-white/[0.06] p-7 transition-colors hover:border-brand-green/50"
              >
                <Icon size={18} aria-hidden="true" className="text-brand-green shrink-0 mt-0.5" />
                <span>
                  <span className="flex items-center gap-1 text-white font-bold text-sm group-hover:text-brand-green transition-colors">
                    {titulo} <ArrowUpRight size={12} aria-hidden="true" />
                  </span>
                  <span className="mt-0.5 block text-sm leading-[1.6] text-[#cfe3d8]">{desc}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        {maisLidos.length > 0 && (
          <div>
            <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-brand-green">{t.popularLabel}</p>
            <h2 className="font-display text-white leading-none mb-8" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>{t.popularTitle}</h2>
            <ol className="space-y-1">
              {maisLidos.map((a, i) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className="group flex gap-4 rounded-[20px] border border-white/[0.14] bg-white/[0.06] p-5 mb-3">
                    <span className="font-display text-brand-green/60 text-2xl leading-none w-8 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                    <span>
                      <span className="block text-white text-sm font-bold leading-snug group-hover:text-brand-green transition-colors">{a.title}</span>
                      <span className="mt-1 block text-[11px] uppercase tracking-widest text-[#9fc4b2]">{a.category} · {a.readTime} min</span>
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
