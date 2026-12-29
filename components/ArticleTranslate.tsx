'use client'

import { useState } from 'react'
import { Globe, RotateCcw, Loader2 } from 'lucide-react'
import { useLocale } from '@/components/LocaleProvider'
import { LOCALE_LABELS } from '@/lib/locale'
import { montar, segmentar } from '@/lib/traducao'

const AVISOS: Record<string, string> = {
  en: 'Translated automatically · May contain inaccuracies',
  es: 'Traducido automáticamente · Puede contener imprecisiones',
  fr: 'Traduit automatiquement · Peut contenir des imprécisions',
  de: 'Automatisch übersetzt · Kann Ungenauigkeiten enthalten',
  zh: '自动翻译 · 可能存在不准确之处',
}
const ERROS: Record<string, string> = {
  en: 'Translation is unavailable right now. Please try again later.',
  es: 'La traducción no está disponible ahora. Inténtalo más tarde.',
  fr: 'La traduction est indisponible pour le moment. Réessaie plus tard.',
  de: 'Die Übersetzung ist gerade nicht verfügbar. Versuche es später erneut.',
  zh: '翻译暂时不可用，请稍后再试。',
}

interface Props {
  slug: string
  originalContent: string
  onTranslated: (content: string, title: string, excerpt: string) => void
  onReset: () => void
  isTranslated: boolean
}

export function ArticleTranslate({
  slug,
  originalContent,
  onTranslated,
  onReset,
  isTranslated,
}: Props) {
  const { locale, t } = useLocale()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Só mostra o botão se o locale não for PT
  if (locale === 'pt') return null

  const localeInfo = LOCALE_LABELS[locale]

  async function handleTranslate() {
    if (isTranslated) {
      onReset()
      return
    }

    setLoading(true)
    setError(null)

    try {
      const pedir = async (p: number): Promise<{ traducoes: string[]; total: number }> => {
        const res = await fetch(`/api/traduzir/${slug}?l=${locale}&p=${p}`)
        if (!res.ok) throw new Error('Erro na tradução')
        return res.json()
      }
      // A primeira parte diz quantas são; as outras seguem em paralelo.
      const primeira = await pedir(0)
      const restantes = await Promise.all(Array.from({ length: primeira.total - 1 }, (_, i) => pedir(i + 1)))
      const [titulo, resumo, ...corpo] = [primeira, ...restantes].flatMap((r) => r.traducoes)
      onTranslated(montar(segmentar(originalContent), corpo), titulo, resumo)
    } catch {
      setError(ERROS[locale] ?? ERROS.en)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 mt-6 mb-2">
      <button
        onClick={handleTranslate}
        disabled={loading}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider border transition-all ${
          isTranslated
            ? 'border-brand-green/40 text-brand-green bg-brand-green/5 hover:bg-brand-green/10'
            : 'border-white/15 text-white/50 hover:border-brand-green/40 hover:text-brand-green hover:bg-brand-green/5'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {loading ? (
          <>
            <Loader2 size={12} className="animate-spin" />
            {t('blog', 'translating')}
          </>
        ) : isTranslated ? (
          <>
            <RotateCcw size={12} />
            {t('blog', 'show_original')}
          </>
        ) : (
          <>
            <Globe size={12} />
            {localeInfo.flag} {t('blog', 'translate_btn')} → {localeInfo.label}
          </>
        )}
      </button>

      {error && (
        <p className="text-red-400/70 text-[11px]">{error}</p>
      )}

      {isTranslated && (
        <p className="text-[10px] text-white/25 font-mono">
          {AVISOS[locale] ?? AVISOS.en}
        </p>
      )}
    </div>
  )
}
