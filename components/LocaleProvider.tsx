'use client'

import { createContext, useContext, useState, useCallback, useEffect, useTransition } from 'react'
import { LOCALES, DEFAULT_LOCALE } from '@/lib/locale'
import type { Locale } from '@/lib/locale'

/** Idioma do visitante: cookie guardado > idioma do browser > português. */
function detectLocale(): Locale {
  try {
    const m = document.cookie.match(/(?:^|; )NEXT_LOCALE=([^;]+)/)
    if (m && (LOCALES as readonly string[]).includes(m[1])) return m[1] as Locale
    for (const l of navigator.languages ?? [navigator.language]) {
      const base = l.toLowerCase().split('-')[0]
      if ((LOCALES as readonly string[]).includes(base)) return base as Locale
    }
  } catch {
    /* sem acesso a cookies/navigator: fica o padrão */
  }
  return DEFAULT_LOCALE
}

interface LocaleContextValue {
  locale: Locale
  messages: Record<string, Record<string, string>>
  t: (section: string, key: string) => string
  changeLocale: (locale: Locale) => void
  isPending: boolean
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: 'pt',
  messages: {},
  t: (_, key) => key,
  changeLocale: () => {},
  isPending: false,
})

export function useLocale() {
  return useContext(LocaleContext)
}

interface Props {
  locale: Locale
  messages: Record<string, Record<string, string>>
  children: React.ReactNode
}

export function LocaleProvider({ locale: initialLocale, messages: initialMessages, children }: Props) {
  const [locale, setLocale] = useState<Locale>(initialLocale)
  const [messages, setMessages] = useState(initialMessages)
  const [isPending, startTransition] = useTransition()

  const t = useCallback(
    (section: string, key: string): string => {
      return messages?.[section]?.[key] ?? key
    },
    [messages]
  )

  const changeLocale = useCallback(async (newLocale: Locale) => {
    // Guarda preferência em cookie
    document.cookie = `NEXT_LOCALE=${newLocale};max-age=${60 * 60 * 24 * 365};path=/;samesite=lax`

    startTransition(async () => {
      try {
        const res = await fetch(`/messages/${newLocale}.json`)
        const data = await res.json()
        setMessages(data)
        setLocale(newLocale)
      } catch {
        // fallback silencioso
      }
    })
  }, [])

  // Na primeira visita (e nas seguintes) aplica o idioma detetado no browser.
  useEffect(() => {
    const detected = detectLocale()
    if (detected !== initialLocale) void changeLocale(detected)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // O HTML vem sempre em português: diz ao browser e aos leitores de ecrã a língua escolhida.
  useEffect(() => {
    document.documentElement.lang = locale === 'pt' ? 'pt-PT' : locale
  }, [locale])

  return (
    <LocaleContext.Provider value={{ locale, messages, t, changeLocale, isPending }}>
      {children}
    </LocaleContext.Provider>
  )
}
