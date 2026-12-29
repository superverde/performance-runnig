import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Star, Footprints, Watch, HeartPulse, Zap, Package, Sparkles, type LucideIcon } from 'lucide-react'
import { Redis } from '@upstash/redis'
import { sapatos, relogios, sensoresFc, nutricao, acessorios, linkCompra, type SapatoProduto } from '@/lib/products'
import { selectRotatingProducts, getCurrentRotationBucket } from '@/lib/rotation'
import { trackedLink, toSlug } from '@/lib/tracking'
import { IrunFaixa } from '@/components/IrunFaixa'
import { IrunMontra } from '@/components/IrunMontra'

// Regenera a cada 6 horas — garante que a ordenação por clicks e a rotação de produtos ficam atualizadas
export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Equipamento de Corrida — Análises Editoriais e Recomendações',
  description:
    'Análises de equipamento de corrida: sapatilhas, relógios GPS, sensores e acessórios, escolhidos com base nas especificações dos fabricantes e na evidência científica.',
  keywords: [
    'melhores sapatos corrida 2025', 'review sapatos trail', 'relógio GPS corrida',
    'equipamento corrida portugal', 'garmin forerunner review', 'hoka review',
    'on running review', 'meias corrida', 'equipamento trail running',
  ],
  alternates: { canonical: 'https://www.performancerunning.pt/equipamento' },
  openGraph: {
    title: 'Equipamento de Corrida — Análises Editoriais | Performance Running',
    description: 'Análises editoriais honestas de sapatos, relógios GPS e equipamento técnico de corrida, sem testes físicos próprios.',
    images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80', width: 1200, height: 630 }],
  },
}

const SITE_URL = 'https://www.performancerunning.pt'

/**
 * Quantos produtos mostrar por categoria em cada ciclo de rotação (múltiplo
 * das colunas da grid, para não deixar filas incompletas) e quantos dos
 * mais clicados ficam sempre fixos ("pinned") independentemente da rotação.
 */
const ROTATION_CONFIG = {
  sapatos: { visibleCount: 6, pinnedCount: 2 },
  relogios: { visibleCount: 4, pinnedCount: 2 },
  sensoresFc: { visibleCount: 3, pinnedCount: 1 },
  nutricao: { visibleCount: 6, pinnedCount: 2 },
  acessorios: { visibleCount: 8, pinnedCount: 2 },
} as const


/**
 * Ordena os produtos pelo número de clicks reais (mais clicado primeiro).
 * Produtos sem clicks mantêm a ordem original entre si (sort estável).
 */
function sortByClicks<T extends { name: string }>(
  arr: T[],
  clicks: Record<string, number>
): T[] {
  return [...arr].sort((a, b) => {
    const ca = clicks[toSlug(a.name)] ?? 0
    const cb = clicks[toSlug(b.name)] ?? 0
    return cb - ca // decrescente; empate → ordem original (sort estável)
  })
}

function Stars({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={12}
          className={i < n ? 'text-brand-green fill-brand-green' : 'text-white/15'}
        />
      ))}
    </span>
  )
}

/**
 * Imagem de produto com fallback estilizado.
 * Produtos novos ainda sem imagem confirmada (`img: ''`) mostram um
 * placeholder consistente com o tema do site em vez de uma imagem partida
 * ou incorreta — ver nota em lib/products.ts sobre o processo de confirmação.
 */
function ProductImage({
  src,
  alt,
  icon: Icon,
}: {
  src: string
  alt: string
  icon: LucideIcon
}) {
  if (!src) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-white/[0.06] to-white/[0.01] text-white/20">
        <Icon size={30} strokeWidth={1.5} />
        <span className="text-[9px] font-bold uppercase tracking-widest">Imagem em breve</span>
      </div>
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
    />
  )
}

/**
 * Preço do produto. Se `verified` for false (ver `precoVerificado` em
 * lib/products.ts), mostra uma etiqueta "Preço a confirmar" — nunca
 * apresenta uma estimativa de pesquisa como se fosse um preço confirmado
 * na loja.
 */
function PriceTag({
  preco,
  verified,
  className = 'text-[1.45rem] font-extrabold text-[#14201a] whitespace-nowrap',
  wrapperClassName = '',
}: {
  preco: string
  verified: boolean
  className?: string
  wrapperClassName?: string
}) {
  return (
    <span className={`flex flex-col items-end shrink-0 ${wrapperClassName}`}>
      <span className={className}>{preco}</span>
      {!verified && (
        <span className="text-[0.75rem] font-semibold text-[#71837a] mt-0.5 whitespace-nowrap">
          Preço a confirmar
        </span>
      )}
    </span>
  )
}

/**
 * "Novidade do Dia" — spotlight grande no topo da página com um lançamento/
 * tendência de sapatilha por dia (ver campo `novidade` em lib/products.ts).
 * Rotação determinística por dia do ano — muda todos os dias à meia-noite,
 * mas mantém-se estável entre pedidos no mesmo dia (e entre revalidações
 * dos 6h da página) sem precisar de estado em Redis.
 */
function getNovidadeDoDia(): SapatoProduto {
  const candidatos = sapatos.filter((s) => s.novidade)
  const pool = candidatos.length > 0 ? candidatos : sapatos
  const now = new Date()
  const startOfYear = new Date(now.getFullYear(), 0, 1)
  const dayNumber = Math.floor((now.getTime() - startOfYear.getTime()) / 86_400_000)
  return pool[dayNumber % pool.length]
}

export default async function EquipamentoPage() {
  const novidade = getNovidadeDoDia()
  const bucket = getCurrentRotationBucket()

  // Lê clicks totais do Redis — ordena produtos pelo que os utilizadores mais clicam
  let clicks: Record<string, number> = {}
  try {
    const redis = Redis.fromEnv()
    const raw = await redis.hgetall('clicks:total')
    if (raw) clicks = raw as Record<string, number>
  } catch {
    // Redis indisponível → mantém ordem original sem quebrar a página
  }

  // 1) ordena por clicks reais, 2) seleciona o subconjunto do ciclo de rotação atual
  const sapatos_r = selectRotatingProducts(
    sortByClicks(sapatos, clicks), clicks, toSlug,
    ROTATION_CONFIG.sapatos.visibleCount, ROTATION_CONFIG.sapatos.pinnedCount, 'sapatos', bucket
  )
  const relogios_r = selectRotatingProducts(
    sortByClicks(relogios, clicks), clicks, toSlug,
    ROTATION_CONFIG.relogios.visibleCount, ROTATION_CONFIG.relogios.pinnedCount, 'relogios', bucket
  )
  const sensoresFc_r = selectRotatingProducts(
    sortByClicks(sensoresFc, clicks), clicks, toSlug,
    ROTATION_CONFIG.sensoresFc.visibleCount, ROTATION_CONFIG.sensoresFc.pinnedCount, 'sensoresFc', bucket
  )
  const nutricao_r = selectRotatingProducts(
    sortByClicks(nutricao, clicks), clicks, toSlug,
    ROTATION_CONFIG.nutricao.visibleCount, ROTATION_CONFIG.nutricao.pinnedCount, 'nutricao', bucket
  )
  const acessorios_r = selectRotatingProducts(
    sortByClicks(acessorios, clicks), clicks, toSlug,
    ROTATION_CONFIG.acessorios.visibleCount, ROTATION_CONFIG.acessorios.pinnedCount, 'acessorios', bucket
  )

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Equipamento de Corrida — Reviews Performance Running',
    description: 'Análises editoriais honestas de sapatos, relógios GPS e equipamento técnico de corrida, sem testes físicos próprios.',
    url: `${SITE_URL}/equipamento`,
    inLanguage: 'pt-PT',
  }

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Equipamento', item: `${SITE_URL}/equipamento` },
    ],
  }

  return (
    <div className="min-h-screen bg-[#f6f8f5] text-[#14201a]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden bg-[#06110c] pb-16 pt-[124px] text-white"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1920&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(6,17,12,.94) 0%, rgba(6,17,12,.72) 52%, rgba(6,17,12,.18) 100%)' }} />
        <div className="relative mx-auto max-w-[1180px] px-5">
          <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-brand-green">Equipamento · Reviews honestas</p>
          <h1 className="font-display mb-4 leading-[0.95] text-white" style={{ fontSize: 'clamp(2.8rem, 7vw, 5rem)' }}>
            Analisado com critério.<br /><span className="text-brand-green">Não vendido por patrocínios.</span>
          </h1>
          <p className="max-w-[58ch] text-[1.08rem] leading-[1.65] text-[#cfe3d8]">
            Selecionamos e analisamos o equipamento mais relevante para corredores portugueses.
            Sem patrocínios que influenciem as notas. Links de afiliado ajudam a manter o site gratuito.
          </p>
          <Link
            href="/equipamento/melhores-sapatilhas"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand-green px-[26px] py-[15px] font-extrabold text-[#04241a] shadow-[0_10px_34px_rgba(46,230,168,0.35)] transition-colors hover:bg-[#5ff0bc]"
          >
            Guia: melhores sapatilhas de corrida 2027 <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-[1180px] space-y-20 px-5 py-[72px]">

        {/* ── Novidade do Dia ── */}
        <section className="relative rounded-3xl overflow-hidden border border-[#dde6df] bg-white">
          <div
            className="absolute inset-0 pointer-events-none opacity-70"
            style={{ background: `radial-gradient(80% 60% at 85% 30%, ${novidade.badgeColor}20, transparent 65%)` }}
          />
          <div className="relative grid md:grid-cols-2 items-center">
            {/* Imagem grande */}
            <div className="order-1 md:order-2 relative h-64 sm:h-80 md:h-[28rem] overflow-hidden bg-gradient-to-br from-white/[0.03] to-transparent">
              <img
                src={novidade.img}
                alt={novidade.name}
                className="w-full h-full object-contain p-8 sm:p-10 md:p-14 drop-shadow-[0_25px_60px_rgba(0,0,0,0.6)]"
              />
            </div>

            {/* Texto */}
            <div className="order-2 md:order-1 p-8 sm:p-10 md:p-14">
              <div className="flex items-center gap-2.5 flex-wrap mb-5">
                <span
                  className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.25em] font-mono px-3 py-1.5 rounded-full"
                  style={{ background: novidade.badgeColor, color: '#000' }}
                >
                  <Sparkles size={11} /> Novidade do Dia
                </span>
                {novidade.novidade && (
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#4c5d54] border border-[#dde6df] px-2.5 py-1 rounded-full">
                    {novidade.novidade}
                  </span>
                )}
              </div>

              <h2
                className="font-display mb-4 leading-[0.95] text-[#14201a]"
                style={{ fontSize: 'clamp(2.1rem, 5vw, 3.4rem)' }}
              >
                {novidade.name}
              </h2>

              <div className="flex items-center gap-3 mb-4">
                <Stars n={novidade.rating} />
                <span className="text-[#71837a] text-xs">{novidade.rating}/5</span>
                <span className="text-[#71837a]">•</span>
                <span className="text-[11px] text-[#71837a] font-mono uppercase tracking-wider">{novidade.categoria}</span>
              </div>

              <p className="text-[#4c5d54] text-sm sm:text-base leading-relaxed mb-7 max-w-md">
                {novidade.desc}
              </p>

              <div className="flex items-center gap-6 flex-wrap">
                <a
                  href={trackedLink(novidade.name, linkCompra(novidade).url)}
                  target="_blank"
                  rel={linkCompra(novidade).rel}
                  className="group/cta inline-flex items-center gap-2.5 font-extrabold text-[#04241a] bg-brand-green px-[26px] py-[15px] rounded-full hover:bg-[#5ff0bc] transition-colors"
                >
                  Ver em {linkCompra(novidade).loja}
                  <ArrowUpRight size={16} className="transition-transform group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                </a>
                <PriceTag preco={novidade.preco} verified={novidade.precoVerificado} className="text-[1.45rem] font-extrabold text-[#14201a] whitespace-nowrap" />
              </div>
            </div>
          </div>
        </section>

        {/* ── Sapatos ── */}
        <section id="sapatos">
          <div className="mb-8">
            <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Análises editoriais · 01</p>
            <h2 className="font-display leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>Sapatos de Corrida</h2>
            <p className="text-[#4c5d54] text-sm mt-1">Para estrada, pista e trilho. Avaliação independente.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {sapatos_r.map((s) => (
              <article
                key={s.name}
                className="group border border-[#dde6df] rounded-[20px] overflow-hidden bg-white hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)] transition-all"
              >
                <div className="relative h-44 overflow-hidden">
                  <ProductImage src={s.img} alt={s.name} icon={Footprints} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                  <div className="absolute top-3 left-3">
                    <span
                      className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full"
                      style={{ background: s.badgeColor, color: '#000' }}
                    >
                      {s.badge}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <span className="text-[10px] text-[#4c5d54] font-mono uppercase tracking-wider border border-[#dde6df] px-2 py-0.5 rounded">
                      {s.categoria}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="min-w-0 break-words font-black text-lg tracking-tight">{s.name}</h3>
                    <PriceTag preco={s.preco} verified={s.precoVerificado} />
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <Stars n={s.rating} />
                    <span className="text-[11px] text-[#71837a]">{s.rating}/5</span>
                  </div>
                  <p className="text-[#4c5d54] text-sm leading-relaxed mb-4">{s.desc}</p>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-brand-green font-bold mb-1.5">Pontos fortes</p>
                      <ul className="space-y-1">
                        {s.pros.map((p) => (
                          <li key={p} className="text-[11px] text-[#71837a] flex items-start gap-1.5">
                            <span className="text-brand-green mt-px">+</span>{p}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-red-400/60 font-bold mb-1.5">Limitações</p>
                      <ul className="space-y-1">
                        {s.contras.map((c) => (
                          <li key={c} className="text-[11px] text-[#71837a] flex items-start gap-1.5">
                            <span className="text-red-400/60 mt-px">−</span>{c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <a
                    href={trackedLink(s.name, linkCompra(s).url)}
                    target="_blank"
                    rel={linkCompra(s).rel}
                    className="inline-flex items-center gap-1.5 font-extrabold text-[#04241a] bg-brand-green px-[26px] py-[15px] rounded-full hover:bg-[#5ff0bc] transition-colors"
                  >
                    Ver na {linkCompra(s).loja} <ArrowUpRight size={12} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── Relógios GPS ── */}
        <section id="relogios">
          <div className="mb-8">
            <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Análises editoriais · 02</p>
            <h2 className="font-display leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>Relógios GPS</h2>
            <p className="text-[#4c5d54] text-sm mt-1">A ferramenta mais importante de um corredor sério.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {relogios_r.map((r) => (
              <article
                key={r.name}
                className="group border border-[#dde6df] rounded-[20px] overflow-hidden bg-white hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)] transition-all"
              >
                <div className="relative h-44 overflow-hidden">
                  <ProductImage src={r.img} alt={r.name} icon={Watch} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                  <div className="absolute top-3 left-3">
                    <span
                      className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full"
                      style={{ background: r.badgeColor, color: '#000' }}
                    >
                      {r.badge}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="min-w-0 break-words font-black text-lg tracking-tight">{r.name}</h3>
                    <PriceTag preco={r.preco} verified={r.precoVerificado} />
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <Stars n={r.rating} />
                    <span className="text-[11px] text-[#71837a]">{r.rating}/5</span>
                  </div>
                  <p className="text-[#4c5d54] text-sm leading-relaxed mb-3">{r.desc}</p>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-brand-green font-bold mb-1.5">Pontos fortes</p>
                      <ul className="space-y-1">
                        {r.pros.map((p) => (
                          <li key={p} className="text-[11px] text-[#71837a] flex items-start gap-1.5">
                            <span className="text-brand-green mt-px">+</span>{p}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-red-400/60 font-bold mb-1.5">Limitações</p>
                      <ul className="space-y-1">
                        {r.contras.map((c) => (
                          <li key={c} className="text-[11px] text-[#71837a] flex items-start gap-1.5">
                            <span className="text-red-400/60 mt-px">−</span>{c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <a
                    href={trackedLink(r.name, linkCompra(r).url)}
                    target="_blank"
                    rel={linkCompra(r).rel}
                    className="inline-flex items-center gap-1.5 font-extrabold text-[#04241a] bg-brand-green px-[26px] py-[15px] rounded-full hover:bg-[#5ff0bc] transition-colors"
                  >
                    Ver na {linkCompra(r).loja} <ArrowUpRight size={12} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── Monitores FC ── */}
        <section className="border-t border-[#dde6df] pt-16">
          <div className="mb-10">
            <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Análises editoriais · 03</p>
            <h2 className="font-display leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>Bracelets e Sensores de Frequência Cardíaca</h2>
            <p className="text-[#4c5d54] text-sm mt-2 max-w-2xl">
              Treinar por zonas de FC exige precisão. Os sensores de pulso dos relógios GPS têm erros de ±5-10% em intensidades elevadas — os monitores dedicados são a solução usada em laboratórios de fisiologia.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
            {sensoresFc_r.map((s) => (
              <article
                key={s.name}
                className="group border border-[#dde6df] rounded-[20px] overflow-hidden bg-white hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)] transition-all flex flex-col"
              >
                <div className="relative h-48 overflow-hidden">
                  <ProductImage src={s.img} alt={s.name} icon={HeartPulse} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                  <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                    <span
                      className="text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider text-black"
                      style={{ background: s.badgeColor }}
                    >
                      {s.badge}
                    </span>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider bg-[#e2f7ee] text-[#0a7a55] border border-[#dde6df]">
                      {s.tipo}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <Stars n={s.rating} />
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="min-w-0 break-words font-black text-lg tracking-tight">{s.name}</h3>
                    <PriceTag preco={s.preco} verified={s.precoVerificado} className="text-[1.45rem] font-extrabold text-[#14201a] whitespace-nowrap" wrapperClassName="ml-2" />
                  </div>
                  <p className="text-[#4c5d54] text-xs leading-relaxed mb-4">{s.desc}</p>

                  {/* Porque escolher */}
                  <div className="bg-brand-green/5 border border-brand-green/15 rounded-lg p-3 mb-4">
                    <p className="text-[9px] uppercase tracking-widest text-brand-green font-bold mb-1">Porque escolher</p>
                    <p className="text-[11px] text-[#4c5d54] leading-relaxed">{s.porque}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-brand-green/70 font-bold mb-1.5">Pontos fortes</p>
                      <ul className="space-y-1">
                        {s.pros.map((p) => (
                          <li key={p} className="text-[11px] text-[#4c5d54] flex items-start gap-1.5">
                            <span className="text-brand-green mt-px">+</span>{p}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-red-400/60 font-bold mb-1.5">Limitações</p>
                      <ul className="space-y-1">
                        {s.contras.map((c) => (
                          <li key={c} className="text-[11px] text-[#71837a] flex items-start gap-1.5">
                            <span className="text-red-400/60 mt-px">−</span>{c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <a
                    href={trackedLink(s.name, linkCompra(s).url)}
                    target="_blank"
                    rel={linkCompra(s).rel}
                    className="mt-auto inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-black bg-brand-green px-4 py-2.5 rounded-lg hover:bg-[#5ff0bc] transition-colors justify-center"
                  >
                    Ver na {linkCompra(s).loja} <ArrowUpRight size={12} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── Nutrição ── */}
        <section id="nutricao" className="border-t border-[#dde6df] pt-16">
          <div className="mb-10">
            <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Análises editoriais · 04</p>
            <h2 className="font-display leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>Nutrição para Corredores</h2>
            <p className="text-[#4c5d54] text-sm mt-2 max-w-2xl">
              A nutrição é o fator mais negligenciado no treino de corrida. Gels, isotónicos e proteína de recuperação fazem a diferença entre bater um recorde pessoal e morrer ao km 30 de maratona.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
            {nutricao_r.map((n) => (
              <article
                key={n.name}
                className="group border border-[#dde6df] rounded-[20px] overflow-hidden bg-white hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)] transition-all flex flex-col"
              >
                <div className="relative h-40 overflow-hidden">
                  <ProductImage src={n.img} alt={n.name} icon={Zap} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                  <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                    <span
                      className="text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider text-black"
                      style={{ background: n.badgeColor }}
                    >
                      {n.badge}
                    </span>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider bg-[#e2f7ee] text-[#0a7a55] border border-[#dde6df]">
                      {n.tipo}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <Stars n={n.rating} />
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-black text-base tracking-tight">{n.name}</h3>
                    <PriceTag preco={n.preco} verified={n.precoVerificado} className="text-[1.45rem] font-extrabold text-[#14201a] whitespace-nowrap" wrapperClassName="ml-2" />
                  </div>
                  <p className="text-[#4c5d54] text-xs leading-relaxed mb-4">{n.desc}</p>

                  {/* Porque escolher */}
                  <div className="bg-brand-green/5 border border-brand-green/15 rounded-lg p-3 mb-4">
                    <p className="text-[9px] uppercase tracking-widest text-brand-green font-bold mb-1">Porque usar</p>
                    <p className="text-[11px] text-[#4c5d54] leading-relaxed">{n.porque}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-brand-green/70 font-bold mb-1.5">Pontos fortes</p>
                      <ul className="space-y-1">
                        {n.pros.map((p) => (
                          <li key={p} className="text-[11px] text-[#4c5d54] flex items-start gap-1.5">
                            <span className="text-brand-green mt-px">+</span>{p}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-red-400/60 font-bold mb-1.5">Limitações</p>
                      <ul className="space-y-1">
                        {n.contras.map((c) => (
                          <li key={c} className="text-[11px] text-[#71837a] flex items-start gap-1.5">
                            <span className="text-red-400/60 mt-px">−</span>{c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <a
                    href={trackedLink(n.name, linkCompra(n).url)}
                    target="_blank"
                    rel={linkCompra(n).rel}
                    className="mt-auto inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-black bg-brand-green px-4 py-2.5 rounded-lg hover:bg-[#5ff0bc] transition-colors justify-center"
                  >
                    Ver na {linkCompra(n).loja} <ArrowUpRight size={12} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── Acessórios ── */}
        <section id="acessorios">
          <div className="mb-8">
            <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Análises editoriais · 05</p>
            <h2 className="font-display leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>Acessórios Essenciais</h2>
            <p className="text-[#4c5d54] text-sm mt-1">O equipamento complementar que faz diferença.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {acessorios_r.map((a) => (
              <article
                key={a.name}
                className="group border border-[#dde6df] rounded-[20px] overflow-hidden bg-white hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)] transition-all"
              >
                <div className="h-36 overflow-hidden">
                  <ProductImage src={a.img} alt={a.name} icon={Package} />
                </div>
                <div className="p-4">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-brand-green/70">{a.tipo}</span>
                  <h3 className="font-bold text-sm mt-1 mb-1">{a.name}</h3>
                  <p className="text-[#71837a] text-xs leading-relaxed mb-3">{a.desc}</p>
                  <div className="flex items-center justify-between">
                    <PriceTag preco={a.preco} verified={a.precoVerificado} className="text-[1.45rem] font-extrabold text-[#14201a] whitespace-nowrap" />
                    <a
                      href={trackedLink(a.name, linkCompra(a).url)}
                      target="_blank"
                      rel={linkCompra(a).rel}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-[#71837a] hover:text-brand-green transition-colors"
                    >
                      {linkCompra(a).loja} <ArrowUpRight size={10} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── Parceiros ── depois das reviews/guias editoriais, para a página
            se ler primeiro como guia e só depois como montra. */}
        <section aria-label="Parceiros" className="space-y-12 border-t border-[#dde6df] pt-12">
          <IrunFaixa />
          <IrunMontra grupo="sapatilhas" />
          <IrunMontra grupo="eletronica" />
        </section>

                {/* ── Metodologia de classificação ── */}
        <section aria-label="Metodologia de classificação" className="border-t border-[#dde6df] pt-12">
          <h2 className="font-display leading-[0.95] text-[#14201a] mb-4" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>Como classificamos</h2>
          <div className="grid md:grid-cols-2 gap-6 text-sm leading-relaxed text-[#4c5d54] max-w-4xl">
            <p>
              As notas de 1 a 5 são <strong className="text-[#14201a]">análises editoriais</strong>, não testes físicos
              realizados pela equipa. Partem das especificações dos fabricantes, da evidência científica disponível
              e da adequação declarada de cada produto ao uso indicado.
            </p>
            <p>
              Pesamos conforto e amortecimento, estabilidade, durabilidade esperada, peso, preço e relação
              qualidade/preço, e a utilização recomendada. Links de afiliado e comissões não alteram notas nem
              posições, e nenhuma marca paga para aparecer aqui. Quando um produto for testado fisicamente pela
              equipa, isso será dito explicitamente na ficha.
            </p>
          </div>
        </section>

        {/* ── Disclaimer ── */}
        <div className="border-t border-[#dde6df] pt-8">
          <p className="text-xs text-[#4c5d54] leading-relaxed max-w-2xl">
            <strong className="text-[#71837a]">Transparência:</strong> Os botões "Ver na i-Run" são links de afiliado:
            quando compras através deles, recebemos uma comissão sem custo adicional para ti. Os preços são indicativos
            e mudam com promoções e stock: confirma sempre na loja.
            As avaliações são independentes e baseadas nas especificações dos fabricantes e na evidência científica, não em testes próprios — nenhuma marca paga para aparecer aqui.
          </p>
          <div className="mt-4 flex gap-3 flex-wrap">
            <Link href="/blog" className="text-xs text-[#71837a] hover:text-brand-green transition-colors">← Arquivo de Artigos</Link>
            <Link href="/metodologias" className="text-xs text-[#71837a] hover:text-brand-green transition-colors">Metodologias de Treino</Link>
            <Link href="/consulta" className="text-xs text-[#71837a] hover:text-brand-green transition-colors">Consulta Gratuita com IA</Link>
          </div>
        </div>

      </div>
    </div>
  )
}
