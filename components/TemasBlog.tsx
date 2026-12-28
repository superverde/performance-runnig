import Link from 'next/link'
import type { ArticleMeta } from '@/lib/articles'

/**
 * Ligações do arquivo para as páginas de categoria, onde está o índice
 * completo de cada tema. Os filtros do BlogClient são botões, que o Google
 * não segue.
 */
export function TemasBlog({ artigos }: { artigos: ArticleMeta[] }) {
  const totais = new Map<string, number>()
  for (const a of artigos) totais.set(a.category, (totais.get(a.category) ?? 0) + 1)
  const temas = Array.from(totais).sort(([a], [b]) => a.localeCompare(b, 'pt'))

  return (
    <nav aria-labelledby="temas-blog" className="border-t border-[#dde6df] bg-[#f6f8f5]">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 py-10">
        <h2 id="temas-blog" className="text-[#14201a] font-bold text-lg mb-5">Todos os artigos, por tema</h2>
        <ul className="flex flex-wrap gap-2">
          {temas.map(([tema, total]) => (
            <li key={tema}>
              <Link
                href={`/blog/${tema.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')}`}
                className="inline-block px-4 py-2 text-sm rounded-full border border-[#dde6df] text-[#4c5d54] hover:border-[#0a7a55] hover:text-[#0a7a55] transition-colors"
              >
                {tema} <span className="text-[#4c5d54]">({total})</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
