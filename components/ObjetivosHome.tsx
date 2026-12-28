import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

/**
 * «Começa aqui»: entradas por objetivo na homepage (pedido do Pedro,
 * 2026-12-28, auditoria de crescimento). Cada bloco leva à página da
 * modalidade e a 2–3 artigos de plano já publicados. Os slugs são filtrados
 * contra os artigos existentes, por isso um artigo apagado nunca dá link
 * partido.
 */

export interface TextosObjetivos {
  label: string
  title: string
  beginner: string
  beginnerDesc: string
  short: string
  shortDesc: string
  half: string
  halfDesc: string
  marathon: string
  marathonDesc: string
  trail: string
  trailDesc: string
}

interface Bloco {
  titulo: string
  desc: string
  href: string
  artigos: { slug: string; texto: string }[]
}

export function ObjetivosHome({ t, slugs }: { t: TextosObjetivos; slugs: Set<string> }) {
  const blocos: Bloco[] = [
    {
      titulo: t.beginner,
      desc: t.beginnerDesc,
      href: '/blog/do-sofa-aos-10km-principiantes',
      artigos: [
        { slug: 'do-sofa-aos-10km-principiantes', texto: 'Do sofá aos 10 km' },
        { slug: 'metodo-correr-caminhar-principiantes', texto: 'Método correr-caminhar' },
        { slug: 'comecar-correr-excesso-peso-lesoes', texto: 'Começar com excesso de peso' },
      ],
    },
    {
      titulo: t.short,
      desc: t.shortDesc,
      href: '/modalidades/10km',
      artigos: [
        { slug: 'plano-treino-5km-sub-25', texto: '5 km abaixo de 25 min' },
        { slug: 'plano-treino-10km-sub-50', texto: '10 km abaixo de 50 min' },
        { slug: '10km-sub-45-minutos-treino', texto: '10 km abaixo de 45 min' },
      ],
    },
    {
      titulo: t.half,
      desc: t.halfDesc,
      href: '/modalidades/meia-maratona',
      artigos: [
        { slug: 'meia-maratona-sub-2h-principiantes', texto: 'Meia abaixo de 2 h' },
        { slug: 'plano-meia-maratona-sub-1h45', texto: 'Meia abaixo de 1h45' },
        { slug: 'meia-maratona-sub-1h30-treino', texto: 'Meia abaixo de 1h30' },
      ],
    },
    {
      titulo: t.marathon,
      desc: t.marathonDesc,
      href: '/modalidades/maratona',
      artigos: [
        { slug: 'primeira-maratona-gerir-expectativas', texto: 'A primeira maratona' },
        { slug: 'plano-treino-maratona-sub4', texto: 'Maratona abaixo de 4 h' },
        { slug: 'plano-maratona-sub-3h30', texto: 'Maratona abaixo de 3h30' },
      ],
    },
    {
      titulo: t.trail,
      desc: t.trailDesc,
      href: '/modalidades/trail-running',
      artigos: [
        { slug: 'prova-trail-primeira-vez-conselhos', texto: 'A primeira prova de trail' },
        { slug: 'tecnica-subida-descida-trail', texto: 'Técnica de subida e descida' },
        { slug: 'periodizacao-treino-trail-ultra', texto: 'Periodizar para trail e ultra' },
      ],
    },
  ]

  return (
    <section aria-labelledby="objetivos-titulo" className="relative py-16 sm:py-20 border-t border-white/5 bg-black">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-green mb-3 font-mono">{t.label}</p>
        <h2 id="objetivos-titulo" className="font-display text-white leading-none mb-10" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>
          {t.title}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {blocos.map((b) => (
            <div key={b.titulo} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.02] p-5 hover:border-brand-green/40 transition-colors">
              <Link href={b.href} className="group">
                <h3 className="text-white font-black text-lg mb-1 group-hover:text-brand-green transition-colors inline-flex items-center gap-1.5">
                  {b.titulo} <ArrowRight size={14} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform" />
                </h3>
              </Link>
              <p className="text-white/45 text-xs leading-relaxed mb-4">{b.desc}</p>
              <ul className="mt-auto space-y-1.5">
                {b.artigos.filter((a) => slugs.has(a.slug)).map((a) => (
                  <li key={a.slug}>
                    <Link href={`/blog/${a.slug}`} className="text-white/70 text-sm hover:text-brand-green transition-colors">
                      {a.texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
