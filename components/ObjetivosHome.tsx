import type { ReactNode } from 'react'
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
  label: ReactNode
  title: ReactNode
  beginner: ReactNode
  beginnerDesc: ReactNode
  short: ReactNode
  shortDesc: ReactNode
  half: ReactNode
  halfDesc: ReactNode
  marathon: ReactNode
  marathonDesc: ReactNode
  trail: ReactNode
  trailDesc: ReactNode
}

interface Bloco {
  numero: string
  titulo: ReactNode
  desc: ReactNode
  href: string
  artigos: { slug: string; texto: string }[]
}

export function ObjetivosHome({ t, slugs }: { t: TextosObjetivos; slugs: Set<string> }) {
  const blocos: Bloco[] = [
    {
      numero: '5K',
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
      numero: '10K',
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
      numero: '21K',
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
      numero: '42K',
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
      numero: 'Trail',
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
    <section aria-labelledby="objetivos-titulo" className="relative bg-[#f6f8f5] py-[72px]">
      <div className="mx-auto max-w-[1180px] px-5">
        <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">{t.label}</p>
        <h2 id="objetivos-titulo" className="font-display mb-[30px] leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>
          {t.title}
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {blocos.map((b) => (
            <div key={b.numero} className="flex flex-col overflow-hidden rounded-[20px] bg-[#0b1d15] px-[18px] py-6 text-white transition-all hover:outline hover:outline-2 hover:outline-brand-green">
              <Link href={b.href} className="group">
                <span className="font-display block text-[2.4rem] leading-none text-brand-green">{b.numero}</span>
                <h3 className="mt-2 inline-flex items-center gap-1.5 font-bold text-white group-hover:text-brand-green transition-colors">
                  {b.titulo} <ArrowRight size={14} aria-hidden="true" className="group-hover:translate-x-0.5 transition-transform" />
                </h3>
              </Link>
              <p className="mb-4 mt-1.5 text-[0.86rem] leading-[1.45] text-[#b9d4c6]">{b.desc}</p>
              <ul className="mt-auto space-y-1.5">
                {b.artigos.filter((a) => slugs.has(a.slug)).map((a) => (
                  <li key={a.slug}>
                    <Link href={`/blog/${a.slug}`} className="text-sm text-[#dcebe2] hover:text-brand-green transition-colors">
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
