/**
 * Entrevistas «Vozes dos clubes» (secção na página /clubes).
 *
 * Só entra aqui uma entrevista real, com as respostas de quem responde e
 * publicadas com a aprovação dessa pessoa. Nunca preencher com nomes,
 * textos ou fotografias inventados ou de exemplo.
 *
 * Como acrescentar uma entrevista aprovada:
 * 1. Acrescentar um objeto a ENTREVISTAS, seguindo o modelo comentado no
 *    fim deste ficheiro. O `slug` é o endereço próprio da entrevista:
 *    /clubes/entrevistas/<slug> (minúsculas, sem acentos, com hífens).
 * 2. `funcao` é apenas 'presidente' ou 'treinador'.
 * 3. `clubeSlug` (opcional) é o slug da ficha do clube em lib/clubes.ts,
 *    para a entrevista ligar de volta à ficha em /clubes#<clubeSlug>.
 * 4. `fotografia` é opcional. Sem fotografia, o cartão mostra as iniciais
 *    da pessoa. Com fotografia, guardar o ficheiro em public/ (por exemplo
 *    public/entrevistas/<slug>.jpg) e indicar o caminho em `src`, um texto
 *    alternativo em `alt` e, se aplicável, o crédito em `credito`.
 * 5. Em `apresentacao` e em cada `resposta`, os parágrafos separam-se com
 *    uma linha em branco.
 * 6. Manter `aprovada: false` enquanto a pessoa não aprovar a publicação.
 *    Só com `aprovada: true` é que a entrevista aparece na secção, ganha
 *    página própria e entra no sitemap. Enquanto não houver nenhuma
 *    aprovada, a secção «Vozes dos clubes» fica escondida em /clubes.
 * 7. `publicadaEm` (opcional, ISO yyyy-mm-dd) é a data de publicação.
 */

export type FuncaoEntrevistado = 'presidente' | 'treinador'

export interface PerguntaResposta {
  pergunta: string
  /** Parágrafos separados por uma linha em branco. */
  resposta: string
}

export interface FotografiaEntrevista {
  /** Caminho público, por exemplo '/entrevistas/<slug>.jpg'. */
  src: string
  alt: string
  credito?: string
}

export interface Entrevista {
  slug: string
  nome: string
  funcao: FuncaoEntrevistado
  clube: string
  /** Slug da ficha em lib/clubes.ts, se o clube tiver ficha em /clubes. */
  clubeSlug?: string
  fotografia?: FotografiaEntrevista
  /** Pequena apresentação; parágrafos separados por uma linha em branco. */
  apresentacao: string
  perguntas: PerguntaResposta[]
  /** Só `true` depois de a pessoa aprovar a publicação. */
  aprovada: boolean
  /** ISO yyyy-mm-dd */
  publicadaEm?: string
}

export const ROTULO_FUNCAO: Record<FuncaoEntrevistado, string> = {
  presidente: 'Presidente',
  treinador: 'Treinador',
}

export const ENTREVISTAS: Entrevista[] = []

/** Apenas entrevistas aprovadas são mostradas no site. */
export const ENTREVISTAS_APROVADAS: Entrevista[] = ENTREVISTAS.filter((e) => e.aprovada)

export function getEntrevistaAprovada(slug: string): Entrevista | undefined {
  return ENTREVISTAS_APROVADAS.find((e) => e.slug === slug)
}

/*
 * Modelo para acrescentar uma entrevista (substituir os <...> pelos dados
 * reais e aprovados; não publicar o modelo tal como está):
 *
 * {
 *   slug: '<nome-da-pessoa>',
 *   nome: '<Nome da pessoa>',
 *   funcao: 'presidente', // ou 'treinador'
 *   clube: '<Nome do clube>',
 *   clubeSlug: '<slug-da-ficha-em-lib/clubes.ts>', // opcional
 *   fotografia: { src: '/entrevistas/<slug>.jpg', alt: '<descrição>', credito: '<crédito>' }, // opcional
 *   apresentacao: '<pequena apresentação>',
 *   perguntas: [
 *     { pergunta: '<pergunta>', resposta: '<resposta na primeira pessoa>' },
 *   ],
 *   aprovada: false, // passar a true só com a aprovação de quem responde
 *   publicadaEm: '<yyyy-mm-dd>', // opcional
 * },
 */
