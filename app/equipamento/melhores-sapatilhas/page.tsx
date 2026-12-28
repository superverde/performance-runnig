import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, BookOpen } from 'lucide-react'
import { sapatos, linkCompra, type SapatoProduto } from '@/lib/products'
import { getAllArticles } from '@/lib/articles'
import { trackedLink, toSlug } from '@/lib/tracking'

/**
 * Hub «Melhores sapatilhas de corrida» (pedido do Pedro, 2026-12-28, a partir
 * da auditoria de crescimento). URL fixo e sem ano para acumular autoridade de
 * ano para ano: só o título e a data de atualização mudam.
 *
 * Regras (as mesmas de lib/products.ts):
 *  - só modelos que existem no inventário i-Run (lib/products.ts) ou que têm
 *    um artigo «Para Quem É» revisto em content/blog;
 *  - preços só os confirmados na ficha da i-Run (campo `preco`), com a data;
 *  - nada de classificações nem «testámos»: o site não testa as sapatilhas.
 */

const SITE_URL = 'https://www.performancerunning.pt'
const ANO_GUIA = 2027
const ATUALIZADO = '28 de dezembro de 2026'
const PRECOS_LIDOS = '28 de novembro de 2026'

export const revalidate = 86400

export const metadata: Metadata = {
  title: `Melhores Sapatilhas de Corrida ${ANO_GUIA}: Guia por Tipo de Treino`,
  description:
    'Sapatilhas de corrida para treino diário, competição e trail, com links para a análise de cada modelo e preços indicativos confirmados na loja. Atualizado com regularidade.',
  keywords: [
    `melhores sapatilhas de corrida ${ANO_GUIA}`, 'melhores sapatilhas de corrida', 'sapatilhas de corrida',
    'sapatilhas para maratona', 'sapatilhas de trail', 'sapatilhas com placa de carbono', 'sapatilhas treino diário',
  ],
  alternates: { canonical: `${SITE_URL}/equipamento/melhores-sapatilhas` },
  openGraph: {
    title: `Melhores Sapatilhas de Corrida ${ANO_GUIA}`,
    description: 'Treino diário, competição e trail: que sapatilha serve para quê, com a análise de cada modelo.',
    url: `${SITE_URL}/equipamento/melhores-sapatilhas`,
    images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630 }],
  },
}

type Grupo = 'Estrada' | 'Competição' | 'Trail'

interface Linha {
  nome: string
  grupo: Grupo
  resumo: string
  preco?: string
  linkLoja?: string
  artigo?: string
}

/**
 * Modelos com artigo «Para Quem É» que ainda não estão no inventário i-Run de
 * lib/products.ts. O grupo e o resumo vêm do próprio artigo (revisto).
 */
const SO_COM_ARTIGO: { nome: string; grupo: Grupo; slug: string; resumo: string }[] = [
  {
    nome: 'Adidas Adizero Adios Pro 5',
    grupo: 'Competição',
    slug: 'adidas-adizero-adios-pro-5-para-quem-e',
    resumo: 'Sapatilha de competição em estrada da Adidas, com Lightstrike Pro e estrutura de carbono Energyrim; 170 g no tamanho 42 e 4 mm de drop, segundo a i-Run.',
  },
  {
    nome: 'Adidas Adizero Boston 13',
    grupo: 'Estrada',
    slug: 'adidas-adizero-boston-13-para-quem-e',
    resumo: 'Para treinos rápidos e preparação de provas: duas espumas Lightstrike e hastes EnergyRods (de fibra de vidro, segundo a i-Run), 6 mm de drop.',
  },
  {
    nome: 'ASICS Superblast 3',
    grupo: 'Estrada',
    slug: 'asics-superblast-3-para-quem-e',
    resumo: 'Sola muito alta e sem placa, com FF LEAP e FF BLAST PLUS e 8 mm de drop; pensada para longos, rodagens e treinos a ritmo de maratona.',
  },
]

const GRUPOS: { id: Grupo; titulo: string; ancora: string; intro: string; guias: { slug: string; texto: string }[] }[] = [
  {
    id: 'Estrada',
    titulo: 'Treino diário e treinos rápidos em estrada',
    ancora: 'estrada',
    intro:
      'A sapatilha onde fazes a maior parte dos quilómetros. Para a rodagem fácil, privilegia o conforto; para séries e ritmo, uma sapatilha mais leve e reativa. Muitos corredores alternam duas.',
    guias: [
      { slug: 'melhores-sapatilhas-treino-diario-daily-trainers-2026', texto: 'Sapatilhas de treino diário' },
      { slug: 'melhores-sapatilhas-maximalistas-amortecimento-alto', texto: 'Maximalistas e amortecimento alto' },
      { slug: 'quantos-pares-sapatilhas-rotacao', texto: 'Quantos pares ter em rotação' },
    ],
  },
  {
    id: 'Competição',
    titulo: 'Competição (placa de carbono e espumas de alto retorno)',
    ancora: 'competicao',
    intro:
      'As chamadas super-sapatilhas. Em laboratório reduziram o custo energético da corrida face a sapatilhas tradicionais, mas o benefício varia muito de corredor para corredor. Guarda-as para as provas e para as sessões a ritmo de prova.',
    guias: [
      { slug: 'placa-de-carbono-sapatilhas-corrida', texto: 'Como funciona a placa de carbono' },
      { slug: 'melhores-sapatilhas-super-shoes-economicas', texto: 'Super-sapatilhas mais acessíveis' },
      { slug: 'melhores-sapatilhas-corrida-maratona-2026', texto: 'Sapatilhas para maratona' },
      { slug: 'melhores-sapatilhas-5km-10km-rapidos', texto: 'Sapatilhas para 5 e 10 km' },
    ],
  },
  {
    id: 'Trail',
    titulo: 'Trail e montanha',
    ancora: 'trail',
    intro:
      'No trail, a aderência, a proteção e o ajuste do pé contam mais do que o peso. Escolhe pelo terreno onde corres mais: lama, rocha técnica ou caminhos rápidos.',
    guias: [
      { slug: 'melhores-sapatilhas-trail-terrenos-tecnicos', texto: 'Trail em terreno técnico' },
      { slug: 'melhores-sapatilhas-corrida-pisos-mistos-2026', texto: 'Pisos mistos (estrada e terra)' },
    ],
  },
]

/**
 * Liga cada produto ao seu artigo «Para Quem É», quando existe. O resumo é o
 * excerpt do artigo (revisto cientificamente), e não a `desc` de
 * lib/products.ts, que tem frases comerciais sem fonte. Sem artigo, não há
 * resumo.
 */
function linhas(excerpts: Map<string, string>): Linha[] {
  const doInventario: Linha[] = sapatos.map((s: SapatoProduto) => {
    const slug = `${toSlug(s.name)}-para-quem-e`
    const compra = linkCompra(s)
    return {
      nome: s.name,
      grupo: s.categoria,
      resumo: excerpts.get(slug) ?? 'Análise ainda não publicada.',
      preco: s.precoVerificado ? s.preco : undefined,
      linkLoja: compra.url ? trackedLink(s.name, compra.url) : undefined,
      artigo: excerpts.has(slug) ? slug : undefined,
    }
  })
  const nomes = new Set(doInventario.map((l) => l.nome.toLowerCase()))
  const extra: Linha[] = SO_COM_ARTIGO
    .filter((e) => excerpts.has(e.slug) && !nomes.has(e.nome.toLowerCase()))
    .map((e) => ({ nome: e.nome, grupo: e.grupo, resumo: excerpts.get(e.slug) ?? e.resumo, artigo: e.slug }))
  // Primeiro os modelos com análise publicada, depois os restantes; ordem alfabética dentro de cada bloco.
  return [...doInventario, ...extra].sort(
    (a, b) => Number(!!b.artigo) - Number(!!a.artigo) || a.nome.localeCompare(b.nome, 'pt'),
  )
}

export default function MelhoresSapatilhasPage() {
  const artigos = getAllArticles()
  const slugs = new Set(artigos.map((a) => a.slug))
  const excerpts = new Map(artigos.map((a) => [a.slug, a.excerpt]))
  const todas = linhas(excerpts)

  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Melhores sapatilhas de corrida ${ANO_GUIA}`,
    itemListElement: todas
      .filter((l) => l.artigo)
      .map((l, i) => ({ '@type': 'ListItem', position: i + 1, name: l.nome, url: `${SITE_URL}/blog/${l.artigo}` })),
  }
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Equipamento', item: `${SITE_URL}/equipamento` },
      { '@type': 'ListItem', position: 3, name: 'Melhores sapatilhas', item: `${SITE_URL}/equipamento/melhores-sapatilhas` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <section className="relative pt-32 pb-14 border-b border-white/5">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-brand-green text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-4">
            Guia de compra · atualizado a {ATUALIZADO}
          </p>
          <h1 className="font-display text-white leading-none mb-6" style={{ fontSize: 'clamp(2.5rem, 7vw, 5rem)' }}>
            MELHORES SAPATILHAS DE CORRIDA {ANO_GUIA}
          </h1>
          <p className="text-white/70 text-lg leading-relaxed max-w-3xl">
            Não existe a melhor sapatilha para toda a gente: existe a sapatilha certa para cada tipo de treino e
            para o teu pé. Aqui organizamos os modelos por função, com a análise de cada um e o preço indicativo na loja.
          </p>
          <nav aria-label="Secções do guia" className="flex flex-wrap gap-2 mt-8">
            {GRUPOS.map((g) => (
              <a
                key={g.id}
                href={`#${g.ancora}`}
                className="px-4 py-2 rounded-full border border-white/10 text-white/70 text-xs font-bold hover:border-brand-green hover:text-white transition-colors"
              >
                {g.id === 'Estrada' ? 'Estrada' : g.id}
              </a>
            ))}
            <a
              href="#como-escolher"
              className="px-4 py-2 rounded-full border border-white/10 text-white/70 text-xs font-bold hover:border-brand-green hover:text-white transition-colors"
            >
              Como escolher
            </a>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14">
        <p className="text-white/50 text-sm leading-relaxed border-l-2 border-brand-green/50 pl-4 mb-14">
          Não testámos estas sapatilhas: as características vêm dos fabricantes e da ficha da loja, e as análises
          explicam para quem cada modelo faz sentido. A i-Run é parceira do Performance Running; se comprares pelos
          nossos links podemos receber uma comissão, sem custo extra para ti. Preços indicativos lidos na i-Run a{' '}
          {PRECOS_LIDOS} (podem ter mudado: confirma na loja antes de comprar).
        </p>

        {GRUPOS.map((g) => {
          const doGrupo = todas.filter((l) => l.grupo === g.id)
          if (!doGrupo.length) return null
          return (
            <section key={g.id} id={g.ancora} className="mb-20 scroll-mt-24">
              <h2 className="font-display text-white text-3xl sm:text-4xl leading-none mb-4">{g.titulo.toUpperCase()}</h2>
              <p className="text-white/60 leading-relaxed max-w-3xl mb-8">{g.intro}</p>

              <div className="hidden md:block overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">{g.titulo}</caption>
                  <thead className="bg-white/[0.03] text-[10px] uppercase tracking-widest text-white/40 font-mono">
                    <tr>
                      <th scope="col" className="px-4 py-3">Modelo</th>
                      <th scope="col" className="px-4 py-3">Em resumo</th>
                      <th scope="col" className="px-4 py-3 whitespace-nowrap">Preço indicativo</th>
                      <th scope="col" className="px-4 py-3"><span className="sr-only">Ligações</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {doGrupo.map((l) => (
                      <tr key={l.nome} className="align-top">
                        <th scope="row" className="px-4 py-4 text-white font-bold">
                          {l.nome}
                        </th>
                        <td className="px-4 py-4 text-white/60 leading-relaxed">{l.resumo}</td>
                        <td className="px-4 py-4 text-brand-green font-bold whitespace-nowrap">{l.preco ?? '—'}</td>
                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-2 items-start">
                            {l.artigo && (
                              <Link
                                href={`/blog/${l.artigo}`}
                                className="inline-flex items-center gap-1 text-white text-xs font-bold hover:text-brand-green whitespace-nowrap"
                              >
                                <BookOpen size={12} aria-hidden="true" /> Para quem é
                              </Link>
                            )}
                            {l.linkLoja && (
                              <a
                                href={l.linkLoja}
                                target="_blank"
                                rel="noopener noreferrer sponsored"
                                className="inline-flex items-center gap-1 text-white/60 text-xs font-bold hover:text-brand-green whitespace-nowrap"
                              >
                                Ver na i-Run <ArrowUpRight size={12} aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Telemóvel: cartões em vez de tabela */}
              <ul className="md:hidden space-y-3">
                {doGrupo.map((l) => (
                  <li key={l.nome} className="rounded-2xl border border-white/10 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-white font-bold">{l.nome}</h3>
                      <span className="text-brand-green font-bold text-sm whitespace-nowrap">{l.preco ?? '—'}</span>
                    </div>
                    <p className="text-white/55 text-sm leading-relaxed mt-2">{l.resumo}</p>
                    <div className="flex gap-5 mt-3">
                      {l.artigo && (
                        <Link href={`/blog/${l.artigo}`} className="inline-flex items-center gap-1 text-white text-xs font-bold">
                          <BookOpen size={12} aria-hidden="true" /> Para quem é
                        </Link>
                      )}
                      {l.linkLoja && (
                        <a href={l.linkLoja} target="_blank" rel="noopener noreferrer sponsored" className="inline-flex items-center gap-1 text-white/60 text-xs font-bold">
                          Ver na i-Run <ArrowUpRight size={12} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              <ul className="flex flex-wrap gap-x-6 gap-y-2 mt-6 text-sm">
                {g.guias.filter((x) => slugs.has(x.slug)).map((x) => (
                  <li key={x.slug}>
                    <Link href={`/blog/${x.slug}`} className="text-brand-green hover:underline">
                      {x.texto} →
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}

        <section id="como-escolher" className="scroll-mt-24 border-t border-white/5 pt-14">
          <h2 className="font-display text-white text-3xl sm:text-4xl leading-none mb-6">COMO ESCOLHER</h2>
          <div className="grid gap-6 md:grid-cols-3 text-white/60 text-sm leading-relaxed">
            <div>
              <h3 className="text-white font-bold mb-2">1. Começa pelo uso</h3>
              <p>
                Rodagem diária, treinos rápidos, provas ou trail pedem sapatilhas diferentes. Define primeiro para que
                vais usar o par, e só depois o modelo.
              </p>
            </div>
            <div>
              <h3 className="text-white font-bold mb-2">2. O conforto é um bom critério</h3>
              <p>
                A investigação não encontrou um tipo de sapatilha que previna lesões em toda a gente. Nigg e colegas
                (2015) propõem usar o conforto percebido como filtro de escolha. Experimenta a correr, não só de pé.
              </p>
            </div>
            <div>
              <h3 className="text-white font-bold mb-2">3. Muda aos poucos</h3>
              <p>
                Se a nova sapatilha tem menos drop, mais altura ou uma placa, começa por sessões curtas e vigia os
                gémeos, o tendão de Aquiles e a planta do pé nos dias seguintes.
              </p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 mt-8 text-sm">
            {[
              { slug: 'como-escolher-sapatilhas-corrida-guia-pisada', texto: 'Como escolher sapatilhas (e o mito da pisada)' },
              { slug: 'drop-alto-vs-baixo-sapatilhas-diferenca-guia', texto: 'Drop alto ou baixo?' },
            ].filter((x) => slugs.has(x.slug)).map((x) => (
              <li key={x.slug}>
                <Link href={`/blog/${x.slug}`} className="text-brand-green hover:underline">{x.texto} →</Link>
              </li>
            ))}
            <li>
              <Link href="/ferramentas/comparador-sapatilhas" className="text-brand-green hover:underline">
                Comparador de sapatilhas →
              </Link>
            </li>
          </ul>
          <p className="text-white/30 text-xs mt-10">
            Referência: Nigg, B. M., Baltich, J., Hoerzer, S., &amp; Enders, H. (2015). Running shoes and running injuries:
            mythbusting and a proposal for two new paradigms: «preferred movement path» and «comfort filter».{' '}
            <em>British Journal of Sports Medicine</em>, 49(20), 1290–1294. https://doi.org/10.1136/bjsports-2015-095054
          </p>
        </section>
      </div>
    </>
  )
}
