'use client'

/**
 * Texto traduzido no cliente. Em modo estático (Cloudflare Pages) o HTML é
 * gerado uma só vez em português e o idioma do visitante só é conhecido no
 * browser — por isso a tradução passa a ser feita aqui, via LocaleProvider.
 *
 *   <Tx s="hp" k="headline1" />
 *   <Tx s="hp" k="badge_updated" n={558} />      // substitui {n}
 *   <Tx s="hp" k="stat_articles" upper />        // maiúsculas
 */
import { useEffect, useState } from 'react'
import { useLocale } from '@/components/LocaleProvider'

export function Tx({ s, k, n, upper }: { s: string; k: string; n?: number | string; upper?: boolean }) {
  const { t } = useLocale()
  let out = t(s, k)
  if (n !== undefined) out = out.replace('{n}', String(n))
  if (upper) out = out.toUpperCase()
  return <>{out}</>
}

const TOPICS: Record<string, { topics: string[]; tags: string[] }> = {
  pt: { topics: ['5 km','10 km','Meia Maratona','Maratona','Trail Running','Ultra Trail','Corrida Montanha','Meio Fundo'], tags: ['Velocidade','Resistência','21 km','42 km','Montanha','> 60 km','Vertical','Pista'] },
  en: { topics: ['5 km','10 km','Half Marathon','Marathon','Trail Running','Ultra Trail','Mountain Running','Middle Distance'], tags: ['Speed','Endurance','21 km','42 km','Mountain','> 60 km','Vertical','Track'] },
  es: { topics: ['5 km','10 km','Media Maratón','Maratón','Trail Running','Ultra Trail','Carrera Montaña','Medio Fondo'], tags: ['Velocidad','Resistencia','21 km','42 km','Montaña','> 60 km','Vertical','Pista'] },
  fr: { topics: ['5 km','10 km','Semi-Marathon','Marathon','Trail Running','Ultra Trail','Course Montagne','Demi-Fond'], tags: ['Vitesse','Endurance','21 km','42 km','Montagne','> 60 km','Vertical','Piste'] },
  de: { topics: ['5 km','10 km','Halbmarathon','Marathon','Trail Running','Ultra Trail','Berglauf','Mittelstrecke'], tags: ['Geschwindigkeit','Ausdauer','21 km','42 km','Berg','> 60 km','Vertikal','Bahn'] },
  zh: { topics: ['5公里','10公里','半程马拉松','马拉松','越野跑','超级越野','山地跑','中长跑'], tags: ['速度','耐力','21公里','42公里','山地','> 60公里','垂直','田径'] },
}

/** Nome ou etiqueta de uma modalidade (índice 0-7) no idioma do visitante. */
export function TopicText({ i, field }: { i: number; field: 'name' | 'tag' }) {
  const { locale } = useLocale()
  const tl = TOPICS[locale] ?? TOPICS.en
  return <>{field === 'name' ? tl.topics[i] : tl.tags[i]}</>
}

const DATE_LOCALES: Record<string, string> = { zh: 'zh-CN', pt: 'pt-PT', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', en: 'en-GB' }

/** Data de hoje (calculada no browser, para ser sempre a do visitante). */
export function TodayLabel() {
  const { locale } = useLocale()
  const [label, setLabel] = useState('')
  useEffect(() => {
    setLabel(new Date().toLocaleDateString(DATE_LOCALES[locale] ?? 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Lisbon' }))
  }, [locale])
  return <>{label}</>
}

const ANO_NOVO: Record<string, string> = {
  pt: '🎆 Bom Ano 2027! Que seja um ano de muitos quilómetros, com saúde.',
  en: '🎆 Happy New Year 2027! Here’s to many healthy miles.',
  es: '🎆 ¡Feliz Año 2027! Que sea un año de muchos kilómetros, con salud.',
  fr: '🎆 Bonne année 2027 ! Beaucoup de kilomètres et une bonne santé.',
  de: '🎆 Frohes neues Jahr 2027! Viele gesunde Kilometer.',
  zh: '🎆 2027新年快乐！祝你健康地跑过每一公里。',
}

/** Saudação de Ano Novo da homepage, no idioma do visitante. */
export function AnoNovoTexto() {
  const { locale } = useLocale()
  return <>{ANO_NOVO[locale] ?? ANO_NOVO.en}</>
}
