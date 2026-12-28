import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, BookOpen, Footprints } from 'lucide-react'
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
const PRECOS_LIDOS = '28 de dezembro de 2026'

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
  img?: string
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
      { slug: 'sapatilhas-placa-carbono-vale-a-pena-comparativo', texto: 'Placa de carbono: ganhos, riscos e preço' },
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
      { slug: 'melhores-sapatilhas-hibridas-caminho-misto', texto: 'Pisos mistos (estrada e terra)' },
    ],
  },
]

/**
 * O que veio do artigo «Melhores sapatilhas de corrida 2026», que passou a
 * redirecionar para aqui. Cada afirmação tem a fonte em REFERENCIAS.
 */
const CIENCIA: { titulo: string; texto: string }[] = [
  {
    titulo: 'Mais amortecimento não é sempre melhor',
    texto:
      'Num ensaio com 848 corredores, as sapatilhas mais duras associaram-se a maior risco de lesão do que as macias, sobretudo nos corredores mais leves (Malisoux et al., 2020). Mas, noutro estudo, uma sapatilha maximalista aumentou o pico de impacto face a uma convencional, porque a perna ficou mais rígida (Kulmala et al., 2018).',
  },
  {
    titulo: 'As super-sapatilhas ajudam, mas não por igual',
    texto:
      'Em 18 corredores de alto nível, um protótipo com espuma muito resiliente e placa de carbono reduziu o custo energético em cerca de 4 % (Hoogkamer et al., 2018). Em corredores muito treinados, as melhorias foram de 2,6 % a 4,2 %, com grandes diferenças individuais (Barnes e Kilding, 2019).',
  },
  {
    titulo: 'Alternar pares é um hábito sensato',
    texto:
      'Em 264 corredores seguidos durante 22 semanas, quem usava mais do que um par em paralelo teve um risco de lesão cerca de 39 % menor (Malisoux et al., 2015). É uma associação, não prova de causa.',
  },
]

const PERGUNTAS: { q: string; a: string }[] = [
  {
    q: 'Qual é a melhor sapatilha de corrida?',
    a: 'Não existe uma melhor para todos. Escolhe pelo conforto e pelo objetivo: uma sapatilha de treino diário para o volume, uma de competição para provas e uma de trail se corres em trilhos. Experimenta sempre antes de comprar.',
  },
  {
    q: 'As sapatilhas de carbono valem a pena para um corredor amador?',
    a: 'Em laboratório, as super-sapatilhas reduziram o custo energético da corrida em vários por cento, e há dados positivos em corredores recreativos. A resposta individual varia muito. Reserva-as para provas e algumas sessões específicas e treina o volume com outro par.',
  },
  {
    q: 'Vale a pena ter mais do que um par de sapatilhas?',
    a: 'Para quem treina com regularidade, sim. Uma boa base é ter uma sapatilha de treino diário confortável e uma segunda para treinos rápidos ou para trilhos.',
  },
]

const REFERENCIAS: { texto: string; doi: string }[] = [
  { texto: 'Nigg, B. M., Baltich, J., Hoerzer, S., & Enders, H. (2015). Running shoes and running injuries: mythbusting and a proposal for two new paradigms: «preferred movement path» and «comfort filter». British Journal of Sports Medicine, 49(20), 1290–1294.', doi: '10.1136/bjsports-2015-095054' },
  { texto: 'Malisoux, L., Delattre, N., Urhausen, A., & Theisen, D. (2020). Shoe cushioning influences the running injury risk according to body mass: a randomized controlled trial involving 848 recreational runners. The American Journal of Sports Medicine, 48(2), 473–480.', doi: '10.1177/0363546519892578' },
  { texto: 'Kulmala, J.-P., Kosonen, J., Nurminen, J., et al. (2018). Running in highly cushioned shoes increases leg stiffness and amplifies impact loading. Scientific Reports, 8, 17496.', doi: '10.1038/s41598-018-35980-6' },
  { texto: 'Hoogkamer, W., Kipp, S., Frank, J. H., Farina, E. M., Luo, G., & Kram, R. (2018). A comparison of the energetic cost of running in marathon racing shoes. Sports Medicine, 48(4), 1009–1019.', doi: '10.1007/s40279-017-0811-2' },
  { texto: 'Barnes, K. R., & Kilding, A. E. (2019). A randomized crossover study investigating the running economy of highly-trained male and female distance runners in marathon racing shoes versus track spikes. Sports Medicine, 49(2), 331–342.', doi: '10.1007/s40279-018-1012-3' },
  { texto: 'Malisoux, L., Ramesh, J., Mann, R., Seil, R., Urhausen, A., & Theisen, D. (2015). Can parallel use of different running shoes decrease running-related injury risk? Scandinavian Journal of Medicine & Science in Sports, 25(1), 110–115.', doi: '10.1111/sms.12154' },
]

/**
 * Liga cada produto ao seu artigo «Para Quem É», quando existe. O resumo é o
 * excerpt do artigo (revisto cientificamente), e não a `desc` de
 * lib/products.ts, que descreve só a ficha do produto. Sem artigo, não há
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
      img: s.img || undefined,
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

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: PERGUNTAS.map((p) => ({
      '@type': 'Question',
      name: p.q,
      acceptedAnswer: { '@type': 'Answer', text: p.a },
    })),
  }

  const precoNum = (l: Linha) => {
    const m = l.preco?.replace(/\./g, '').replace(',', '.').match(/[\d.]+/)
    return m ? parseFloat(m[0]) : Number.POSITIVE_INFINITY
  }
  const maisAcessiveis = todas
    .filter((l) => l.preco)
    .sort((a, b) => precoNum(a) - precoNum(b))
    .slice(0, 6)

  const cartao = (l: Linha) => (
    <article
      key={l.nome}
      className="group flex flex-col overflow-hidden rounded-[20px] border border-[#dde6df] bg-white transition-all hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)]"
    >
      <div className="relative h-44 overflow-hidden bg-white">
        {l.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={l.img}
            alt={l.nome}
            loading="lazy"
            className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#f6f8f5] text-[#71837a]">
            <Footprints size={30} strokeWidth={1.5} aria-hidden="true" />
            <span className="text-[9px] font-bold uppercase tracking-widest">Imagem em breve</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-[#e2f7ee] px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-[#0a7a55]">
          {l.grupo === 'Estrada' ? 'Treino diário' : l.grupo === 'Competição' ? 'Prova / maratona' : 'Trail'}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="min-w-0 break-words text-lg font-black tracking-tight text-[#14201a]">{l.nome}</h3>
          <span className="shrink-0 whitespace-nowrap text-[1.45rem] font-extrabold text-[#14201a]">{l.preco ?? '—'}</span>
        </div>
        <p className="mb-4 text-sm leading-relaxed text-[#4c5d54]">{l.resumo}</p>
        <div className="mt-auto flex flex-wrap gap-3">
          {l.artigo && (
            <Link
              href={`/blog/${l.artigo}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dde6df] px-5 py-3 text-sm font-extrabold text-[#14201a] transition-colors hover:border-[#0a7a55] hover:text-[#0a7a55]"
            >
              <BookOpen size={14} aria-hidden="true" /> Para quem é
            </Link>
          )}
          {l.linkLoja && (
            <a
              href={l.linkLoja}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-green px-[26px] py-[15px] font-extrabold text-[#04241a] transition-colors hover:bg-[#5ff0bc]"
            >
              Ver na i-Run <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  )

  return (
    <div className="min-h-screen bg-[#f6f8f5] text-[#14201a]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <section className="relative overflow-hidden bg-[#06110c] pb-16 pt-[124px] text-white">
        <div className="relative mx-auto max-w-[1180px] px-5">
          <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-brand-green">
            Guia de compra · atualizado a {ATUALIZADO}
          </p>
          <h1 className="font-display mb-4 leading-[0.95] text-white" style={{ fontSize: 'clamp(2.8rem, 7vw, 5rem)' }}>
            Melhores sapatilhas<br /><span className="text-brand-green">de corrida {ANO_GUIA}</span>
          </h1>
          <p className="max-w-[58ch] text-[1.08rem] leading-[1.65] text-[#cfe3d8]">
            Não existe a melhor sapatilha para toda a gente: existe a sapatilha certa para cada tipo de treino e
            para o teu pé. Aqui organizamos os modelos por função, com a análise de cada um e o preço indicativo na loja.
          </p>
          <nav aria-label="Secções do guia" className="mt-8 flex flex-wrap gap-2">
            {GRUPOS.map((g) => (
              <a
                key={g.id}
                href={`#${g.ancora}`}
                className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-white/80 transition-colors hover:border-brand-green hover:text-white"
              >
                {g.id === 'Estrada' ? 'Treino diário' : g.id === 'Competição' ? 'Prova / maratona' : 'Trail'}
              </a>
            ))}
            <a href="#custo-beneficio" className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-white/80 transition-colors hover:border-brand-green hover:text-white">
              Custo-benefício
            </a>
            <a href="#como-escolher" className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-white/80 transition-colors hover:border-brand-green hover:text-white">
              Como escolher
            </a>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-[1180px] px-5 py-[72px]">
        <p className="mb-14 max-w-3xl border-l-2 border-brand-green pl-4 text-sm leading-relaxed text-[#4c5d54]">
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
              <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">
                {g.id === 'Estrada' ? 'Treino diário' : g.id === 'Competição' ? 'Prova / maratona' : 'Trail'}
              </p>
              <h2 className="font-display mb-4 leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>{g.titulo}</h2>
              <p className="mb-8 max-w-3xl leading-relaxed text-[#4c5d54]">{g.intro}</p>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {doGrupo.map(cartao)}
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {g.guias.filter((x) => slugs.has(x.slug)).map((x) => (
                  <li key={x.slug}>
                    <Link href={`/blog/${x.slug}`} className="font-bold text-[#0a7a55] hover:underline">
                      {x.texto} →
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}

        <section id="custo-beneficio" className="mb-20 scroll-mt-24">
          <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Custo-benefício</p>
          <h2 className="font-display mb-4 leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>Os preços indicativos mais baixos da lista</h2>
          <p className="mb-8 max-w-3xl leading-relaxed text-[#4c5d54]">
            Sem classificações inventadas: estes são simplesmente os modelos acima com o preço indicativo confirmado
            mais baixo a {PRECOS_LIDOS}. Confirma sempre o preço e o stock na loja.
          </p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {maisAcessiveis.map(cartao)}
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {[
              { slug: 'melhores-sapatilhas-super-shoes-economicas', texto: 'Super-sapatilhas mais acessíveis' },
              { slug: 'melhores-sapatilhas-treino-diario-daily-trainers-2026', texto: 'Sapatilhas de treino diário' },
            ].filter((x) => slugs.has(x.slug)).map((x) => (
              <li key={x.slug}>
                <Link href={`/blog/${x.slug}`} className="font-bold text-[#0a7a55] hover:underline">{x.texto} →</Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="como-escolher" className="scroll-mt-24 border-t border-[#dde6df] pt-14">
          <h2 className="font-display mb-6 leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>Como escolher</h2>
          <div className="grid gap-6 text-sm leading-relaxed text-[#4c5d54] md:grid-cols-3">
            <div>
              <h3 className="mb-2 font-bold text-[#14201a]">1. Começa pelo uso</h3>
              <p>Rodagem diária, treinos rápidos, provas ou trail pedem sapatilhas diferentes. Define primeiro para que vais usar o par, e só depois o modelo.</p>
            </div>
            <div>
              <h3 className="mb-2 font-bold text-[#14201a]">2. O conforto é um bom critério</h3>
              <p>A investigação não encontrou um tipo de sapatilha que previna lesões em toda a gente. Nigg e colegas (2015) propõem usar o conforto percebido como filtro de escolha. Experimenta a correr, não só de pé.</p>
            </div>
            <div>
              <h3 className="mb-2 font-bold text-[#14201a]">3. Muda aos poucos</h3>
              <p>Se a nova sapatilha tem menos drop, mais altura ou uma placa, começa por sessões curtas e vigia os gémeos, o tendão de Aquiles e a planta do pé nos dias seguintes.</p>
            </div>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {[
              { slug: 'como-escolher-sapatilhas-corrida-guia-pisada', texto: 'Como escolher sapatilhas (e o mito da pisada)' },
              { slug: 'drop-calcado-corrida-lesoes', texto: 'Drop alto, médio ou zero?' },
              { slug: 'sapatilhas-corrida-pronacao-como-escolher', texto: 'Sapatilhas para pronação' },
              { slug: 'melhores-sapatilhas-crianca-atletismo-jovens', texto: 'Sapatilhas para crianças e jovens' },
            ].filter((x) => slugs.has(x.slug)).map((x) => (
              <li key={x.slug}>
                <Link href={`/blog/${x.slug}`} className="font-bold text-[#0a7a55] hover:underline">{x.texto} →</Link>
              </li>
            ))}
            <li>
              <Link href="/ferramentas/comparador-sapatilhas" className="font-bold text-[#0a7a55] hover:underline">
                Comparador de sapatilhas →
              </Link>
            </li>
          </ul>
        </section>

        <section id="ciencia" className="mt-14 scroll-mt-24 border-t border-[#dde6df] pt-14">
          <h2 className="font-display mb-6 leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>O que diz a ciência</h2>
          <div className="grid gap-6 text-sm leading-relaxed text-[#4c5d54] md:grid-cols-3">
            {CIENCIA.map((c) => (
              <div key={c.titulo}>
                <h3 className="mb-2 font-bold text-[#14201a]">{c.titulo}</h3>
                <p>{c.texto}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="perguntas" className="mt-14 scroll-mt-24 border-t border-[#dde6df] pt-14">
          <h2 className="font-display mb-6 leading-[0.95] text-[#14201a]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>Perguntas frequentes</h2>
          <dl className="max-w-3xl space-y-6">
            {PERGUNTAS.map((p) => (
              <div key={p.q}>
                <dt className="mb-2 font-bold text-[#14201a]">{p.q}</dt>
                <dd className="text-sm leading-relaxed text-[#4c5d54]">{p.a}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mb-3 mt-14 text-xs font-bold text-[#71837a]">Referências</h3>
          <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-[#71837a]">
            {REFERENCIAS.map((r) => (
              <li key={r.doi} className="break-words">
                {r.texto}{' '}
                <a href={`https://doi.org/${r.doi}`} target="_blank" rel="noopener noreferrer" className="underline hover:text-[#0a7a55]">
                  https://doi.org/{r.doi}
                </a>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
