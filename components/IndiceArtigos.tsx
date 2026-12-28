import Link from 'next/link'
import type { ArticleMeta } from '@/lib/articles'

/**
 * Índice de todos os artigos de uma categoria, com ligações reais no HTML.
 * A paginação do BlogClient funciona com botões, que o Google não segue: sem
 * este índice só os 12 artigos mais recentes eram alcançáveis a partir daqui.
 */
export function IndiceArtigos({ titulo, artigos }: { titulo: string; artigos: ArticleMeta[] }) {
  if (artigos.length === 0) return null
  const ordenados = [...artigos].sort((a, b) => a.title.localeCompare(b.title, 'pt'))

  return (
    <section className="border-t border-white/5 bg-[#080808]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <details className="group">
          <summary className="cursor-pointer text-white font-bold text-lg hover:text-brand-green transition-colors">
            {titulo} <span className="text-white/60 text-sm font-normal">({artigos.length} artigos, de A a Z)</span>
          </summary>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {ordenados.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/blog/${a.slug}`}
                  prefetch={false}
                  className="block py-2 text-sm leading-snug text-white/70 hover:text-brand-green transition-colors"
                >
                  {a.title}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  )
}
