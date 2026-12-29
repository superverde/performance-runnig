/**
 * Carrosséis educativos para Instagram e Facebook, um por dia, publicados por
 * /api/cron/carrosseis-social. No Threads e no Pinterest só saem os que tiverem
 * `tambemEm`. Os números vêm dos artigos ligados em `slug`.
 * Imagens (1080x1350, JPEG) em public/social-images/carrosseis/<nome>/1.jpg, 2.jpg...
 */
const SITE_URL = 'https://www.performancerunning.pt'

export const REDES_CARROSSEL = ['facebook', 'instagram', 'threads', 'pinterest'] as const
export type RedeCarrossel = (typeof REDES_CARROSSEL)[number]

/** O Pinterest aceita no máximo 5 imagens por pin de carrossel. */
const MAX_IMAGENS_PINTEREST = 5

export interface Carrossel {
  /** Primeiro dia (hora de Lisboa) em que pode ser publicado. */
  data: string
  nome: string
  titulo: string
  slug: string
  /** Página de destino quando não é um artigo do blogue. */
  caminho?: string
  imagens: number
  texto: string
  hashtags: string
  /** Redes além do Instagram e do Facebook. */
  tambemEm?: RedeCarrossel[]
}

/** Depois deste dia não se publica mais nada, mesmo que algum tenha falhado. */
export const FIM_CARROSSEIS = '2027-01-05'

export const CARROSSEIS: Carrossel[] = [
  {
    data: '2026-12-28',
    nome: 'zonas-frequencia-cardiaca',
    titulo: 'Zonas de frequência cardíaca',
    slug: 'como-calcular-zonas-de-treino-frequencia-cardiaca',
    imagens: 6,
    texto: `Sabes a que frequência cardíaca deves fazer os treinos fáceis?

Primeiro estima a tua máxima: 208 − 0,7 × idade. Depois divide em cinco zonas. Para uma máxima de 185 bpm, a zona 2 fica entre 111 e 130 bpm.

As contas são só um ponto de partida. Na zona 2 deves conseguir falar em frases completas. Se só te saem palavras soltas, abranda.

Guarda para o próximo treino e diz nos comentários: a tua zona 2 parece-te lenta demais?`,
    hashtags: '#treino #treinodecorrida #corridaderua #vidadecorredor',
  },
  {
    data: '2026-12-29',
    nome: 'escolher-sapatilhas',
    titulo: 'Como escolher sapatilhas',
    slug: 'melhores-sapatilhas',
    caminho: '/equipamento/melhores-sapatilhas',
    imagens: 7,
    tambemEm: ['threads', 'pinterest'],
    texto: `O que dizem os estudos sobre sapatilhas de corrida?

O conforto é o melhor filtro que temos. Mais espuma nem sempre é melhor. E num estudo com 264 corredores, quem alternava mais do que um par teve cerca de 39% menos risco de lesão. É uma associação, não prova de causa, mas é um hábito fácil.

Guarda para quando fores comprar o próximo par. Quantos pares usas neste momento?`,
    hashtags: '#treino #treinodecorrida #corridaderua #vidadecorredor',
  },
  {
    data: '2026-12-30',
    nome: '5km-sub-20',
    titulo: '5 km em menos de 20 minutos',
    slug: '5km-treino-velocidade-sub20',
    imagens: 7,
    texto: `Correr 5 km em menos de 20 minutos é manter 4:00/km do primeiro ao último metro, ou 96 segundos por cada volta à pista.

Aqui tens os ritmos de cada treino, a semana-tipo e as séries de terça. É para quem já corre entre 20:30 e 21:30. Se ainda estás acima dos 22 minutos, faz primeiro um bloco intermédio.

Qual é a tua marca aos 5 km?`,
    hashtags: '#treino #treinodecorrida #corridaderua #vidadecorredor',
  },
  {
    data: '2026-12-31',
    nome: 'vo2max-e-limiar',
    titulo: 'VO2max e limiar',
    slug: 'vo2max-e-limiar-anaerobico',
    imagens: 7,
    texto: `Dois corredores com o mesmo VO2max podem ter tempos de maratona muito diferentes.

O VO2max é o teto. O limiar decide quanto desse teto consegues usar durante muito tempo. Treinam-se de forma diferente: 4 × 4 minutos muito fortes para o primeiro, 20 a 40 minutos a ritmo controlado para o segundo. E quase tudo o resto é fácil.

Guarda as duas sessões. Qual delas te custa mais?`,
    hashtags: '#vo2max #fisiologia #resistencia #vidadecorredor',
  },
  {
    data: '2027-01-01',
    nome: 'ultra-trail',
    titulo: 'Semanas de 80 a 100 km para ultra trail',
    slug: 'periodizacao-treino-trail-ultra',
    imagens: 6,
    texto: `Preparar um ultra trail não é só somar quilómetros.

As semanas de 80 a 100 km só aparecem na fase específica, depois de meses de base, e são para quem já tem anos de treino regular. Até lá, regista quilómetros, desnível e horas, e ensaia a alimentação: em duas provas de 161 km, náuseas e vómitos foram o motivo de desistência mais referido.

Que ultra tens na agenda?`,
    hashtags: '#trailrunning #trailportugal #trailbrasil #corridademontanha',
  },
]

/** Carrosséis desta rede cuja data já chegou, do mais antigo para o mais recente. */
export function carrosseisDevidos(hoje: string, rede: RedeCarrossel): Carrossel[] {
  if (hoje > FIM_CARROSSEIS) return []
  const sempre = rede === 'facebook' || rede === 'instagram'
  return CARROSSEIS.filter((c) => c.data <= hoje && (sempre || c.tambemEm?.includes(rede)))
}

export function imagensDoCarrossel(c: Carrossel, rede: RedeCarrossel): string[] {
  const total = rede === 'pinterest' ? Math.min(c.imagens, MAX_IMAGENS_PINTEREST) : c.imagens
  return Array.from({ length: total }, (_, i) => `${SITE_URL}/social-images/carrosseis/${c.nome}/${i + 1}.jpg`)
}

export function linkDoCarrossel(c: Carrossel, rede: RedeCarrossel): string {
  const base = `${SITE_URL}${c.caminho ?? `/blog/${c.slug}`}?utm_source=${rede}&utm_medium=carrossel`
  // No Threads o link conta para o limite de 500 caracteres.
  return rede === 'threads' ? base : `${base}&utm_campaign=${c.nome}`
}

/**
 * No Facebook o link vai no 1.º comentário; no Instagram não há links clicáveis
 * na legenda; no Threads vai no fim do texto; no Pinterest é o destino do pin.
 */
export function legendaDoCarrossel(c: Carrossel, rede: RedeCarrossel): string {
  if (rede === 'threads') return `${c.texto}\n\n${linkDoCarrossel(c, rede)}`
  if (rede === 'pinterest') return `${c.texto}\n\n${c.hashtags}`
  const convite = rede === 'facebook' ? 'Artigo completo no primeiro comentário.' : 'Artigo completo no link da bio.'
  return `${c.texto}\n\n${convite}\n\n${c.hashtags}`
}
