import Link from 'next/link'
import Image from 'next/image'
import { Play } from 'lucide-react'
import type { ArticleMeta } from '@/lib/articles'
import { pickCategoryImage } from '@/lib/images'

interface Props {
  article: ArticleMeta
  featured?: boolean
}

/**
 * Cartão de artigo igual ao da pré-visualização aprovada pelo Pedro
 * (2026-12-28): cartão branco sobre fundo claro, imagem no topo, chip de
 * categoria verde-claro, título, resumo e meta no fundo do cartão.
 */
export function ArticleCard({ article, featured = false }: Props) {
  const photo = article.coverImage ?? pickCategoryImage(article.category, article.slug, 700)

  return (
    <Link
      href={`/blog/${article.slug}`}
      className="group flex h-full w-full flex-col overflow-hidden rounded-[20px] border border-[#dde6df] bg-white text-left transition-all hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)]"
    >
      <span className={`relative block w-full overflow-hidden ${featured ? 'h-[260px]' : 'h-[190px]'}`}>
        <Image
          src={photo}
          alt={article.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="photo-card-img object-cover"
        />
        {article.hasVideo && (
          <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/40 backdrop-blur-sm transition-all group-hover:scale-110 group-hover:bg-brand-green/80">
              <Play size={18} className="ml-0.5 text-white" fill="currentColor" />
            </span>
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-2.5 p-5">
        <span className="self-start rounded-full bg-[#e2f7ee] px-2.5 py-1 text-[0.72rem] font-extrabold uppercase tracking-[0.1em] text-[#0a7a55]">
          {article.category}
        </span>
        <span className="text-[1.55rem] font-bold leading-[1.25] tracking-[-0.01em] text-[#14201a] group-hover:text-[#0a7a55] transition-colors">
          {article.title}
        </span>
        <span className="line-clamp-3 text-[0.95rem] leading-[1.55] text-[#4c5d54]">
          {article.excerpt}
        </span>
        <span className="mt-auto pt-1 text-[0.85rem] font-semibold text-[#71837a]">
          {article.readTime} min de leitura · {article.date} · Ler artigo →
        </span>
      </span>
    </Link>
  )
}
