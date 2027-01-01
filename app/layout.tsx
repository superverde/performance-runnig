import type { Metadata } from 'next'
import { Archivo, JetBrains_Mono, Barlow_Condensed } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { BlackFridayBar } from '@/components/BlackFridayBar'
import { BlackFridayPopup } from '@/components/BlackFridayPopup'
import { BLACK_FRIDAY } from '@/lib/irun-config'
import fs from 'fs'
import path from 'path'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { ScrollReveal } from '@/components/ScrollReveal'
import { GoogleAnalytics } from '@next/third-parties/google'
import { LocaleProvider } from '@/components/LocaleProvider'
import { TraduzirPagina } from '@/components/TraduzirPagina'
import { DEFAULT_LOCALE, getMessages } from '@/lib/locale'

const inter = Archivo({ variable: '--font-geist-sans', subsets: ['latin'] })
const jetbrainsMono = JetBrains_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })
const barlowCondensed = Barlow_Condensed({
  variable: '--font-display',
  weight: ['700', '800', '900'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  display: 'swap',
})

const SITE_URL = 'https://www.performancerunning.pt'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Performance Running — Treino de Corrida, Trail e Atletismo',
    template: '%s | Performance Running',
  },
  description:
    'A maior base de conhecimento científico sobre corrida em português. Fisiologia, treino, nutrição, biomecânica, trail running e prevenção de lesões — novos artigos todos os dias, totalmente gratuito.',
  keywords: [
    'corrida', 'treino de corrida', 'trail running', 'atletismo', 'maratona portuguesa',
    'meia maratona', 'treino maratona', 'performance running', 'fisiologia do exercício',
    'corrida de montanha', 'VO2max', 'periodização treino', 'nutrição corrida',
    'biomecânica corrida', 'prevenção lesões corrida', 'plano treino corrida',
    'ultra trail', 'corrida 5km', 'corrida 10km', 'limiar de lactato',
  ],
  authors: [{ name: 'Performance Running' }],
  creator: 'Performance Running',
  publisher: 'Performance Running',
  openGraph: {
    type: 'website',
    locale: 'pt_PT',
    url: SITE_URL,
    siteName: 'Performance Running',
    title: 'Performance Running — Treino de Corrida, Trail e Atletismo',
    description:
      'A maior base de conhecimento científico sobre corrida em português. Fisiologia, treino, nutrição e biomecânica — artigos novos todos os dias.',
    images: [
      {
        // Antes apontava para uma foto do Unsplash (photo-1571008887538) em
        // vez da imagem OG dedicada que já existe no projeto
        // (public/og.png, 1200x630 — dimensão exata recomendada pelo
        // Facebook/LinkedIn/Twitter). Resolvida contra metadataBase.
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'Performance Running — Corrida e Trail Running',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Performance Running',
    description: 'Ciência aplicada à corrida. Trail, maratona, atletismo. Artigos novos todos os dias.',
    images: ['/og.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  // NAO declarar canonical aqui. Em Next.js o metadata do root layout e
  // herdado por todas as paginas que nao definam o seu proprio canonical, o
  // que fazia com que /blog, /metodologias, /sobre, /contacto e /grupos
  // dissessem ao Google "a versao canonica desta pagina e a homepage" — e o
  // Google deixava de as indexar como paginas proprias. O canonical da
  // homepage esta agora em app/page.tsx e cada pagina declara o seu.
  verification: {
    google: 'qaoSCD-Z9YLteHyX-gwAkmujpnz6jxHssRFxNX9wATU',
    other: {
      'google-site-verification': 'MVoRpGQYV_atkt-Qov_tf6NVxN4TRmRmKWLD2P1Yrss',
      'p:domain_verify': 'de6c425b62ea52e431396177e786e117',
      'fo-verify': '4f8a5ebc-afdc-4a33-adea-df0e264f4f37',
    },
  },
}

const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Performance Running',
  url: SITE_URL,
  // Era favicon.ico (multi-resolução, pensado para a aba do browser) — o
  // Google Rich Results exige um logótipo a sério (idealmente quadrado,
  // min. ~112x112px) para validar o Organization schema. public/logo.png
  // já existia no projeto (512x512) e não estava a ser usado aqui.
  logo: `${SITE_URL}/logo.png`,
  sameAs: [
    'https://www.instagram.com/performancerunning.pt/',
    'https://www.facebook.com/profile.php?id=61591235338834',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    email: 'performance.running0224@gmail.com',
    contactType: 'customer support',
    availableLanguage: 'Portuguese',
  },
}

const websiteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Performance Running',
  url: SITE_URL,
  description: 'A maior base de conhecimento científico sobre corrida em português.',
  inLanguage: 'pt-PT',
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/blog?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
}

/** Destino da faixa de Black Friday: o artigo, se já existir; senão o link de promoções da i-Run. */
function blackFridayHref(): string | null {
  try {
    if (fs.existsSync(path.join(process.cwd(), 'content', 'blog', `${BLACK_FRIDAY.artigoSlug}.md`))) {
      return `/blog/${BLACK_FRIDAY.artigoSlug}`
    }
  } catch {
    // sem acesso ao disco: usa o link externo, se houver
  }
  return BLACK_FRIDAY.link || null
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Site estático: o HTML é sempre gerado em português. O LocaleProvider
  // deteta o idioma do visitante no browser (cookie ou navigator.language) e
  // carrega /messages/<locale>.json. Assim a página é cacheável e não gasta
  // CPU por visita.
  const locale = DEFAULT_LOCALE
  const messages = await getMessages(locale)

  return (
    // As variáveis das fontes têm de estar no <html>: é aí que o Tailwind aplica
    // font-family. No <body>, o <html> não as via e o texto caía em Times New Roman.
    <html lang={locale} className={`dark ${inter.variable} ${jetbrainsMono.variable} ${barlowCondensed.variable}`}>
      <body className="antialiased bg-[#06110c] text-white">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }} />
        <LocaleProvider locale={locale} messages={messages}>
          {/* Só no site estático: usa os dicionários que o build da Cloudflare gera. */}
          {process.env.STATIC_EXPORT && <TraduzirPagina />}
          <ScrollReveal />
          <BlackFridayBar href={blackFridayHref()} />
          <BlackFridayPopup />
          {/* Barra social removida (2026-12-28): ficava sob a navbar fixa e duplicava os ícones sociais já presentes no menu. */}
          <Navbar />
          <main>{children}</main>
          <Footer />
        </LocaleProvider>
        {/* Analytics da Vercel só quando o site corre na Vercel (no export estático da Cloudflare o script não existe). */}
        {!process.env.STATIC_EXPORT && <Analytics />}
        {!process.env.STATIC_EXPORT && <SpeedInsights />}
        {process.env.NEXT_PUBLIC_CF_BEACON_TOKEN && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: process.env.NEXT_PUBLIC_CF_BEACON_TOKEN })}
          />
        )}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}
      </body>
    </html>
  )
}
