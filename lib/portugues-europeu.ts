/**
 * Troca brasileirismos por português europeu nos textos escritos pela IA.
 * Pedir no prompt não chega: os modelos deslizam. Só entram formas em que a
 * troca é sempre segura. Adaptado das correções já usadas nos artigos
 * (CORRECOES_PT, em scripts/generate-articles.mjs).
 */
const TROCAS: [string, string][] = [
  ['carboidratos', 'hidratos de carbono'],
  ['carboidrato', 'hidrato de carbono'],
  ['estresse', 'stress'],
  ['estressante', 'exigente'],
  ['treinamentos', 'treinos'],
  ['treinamento', 'treino'],
  ['panturrilhas', 'gémeos'],
  ['panturrilha', 'gémeos'],
  ['esteiras', 'passadeiras'],
  ['esteira', 'passadeira'],
  ['esportiv([oa]s?)', 'desportiv$1'],
  ['esporte(s?)', 'desporto$1'],
  ['liberação', 'libertação'],
  ['planejamento', 'planeamento'],
  ['planejar', 'planear'],
  ['planejad([oa]s?)', 'planead$1'],
  ['aplicativos', 'aplicações'],
  ['aplicativo', 'aplicação'],
  ['contato(s?)', 'contacto$1'],
  ['registro(s?)', 'registo$1'],
  ['umidade', 'humidade'],
  ['hormônios', 'hormonas'],
  ['hormônio', 'hormona'],
  ['quilômetro(s?)', 'quilómetro$1'],
  ['crônic([oa]s?)', 'crónic$1'],
  ['tênis', 'ténis'],
  ['café da manhã', 'pequeno-almoço'],
  ['de fato', 'de facto'],
  ['em uma', 'numa'],
  ['em um', 'num'],
  ['se você tem', 'se tens'],
  ['se você é', 'se és'],
  ['você pode', 'podes'],
  ['você deve', 'deves'],
  ['você tem', 'tens'],
  ['você quer', 'queres'],
  ['você está', 'estás'],
  ['você vai', 'vais'],
  ['você precisa', 'precisas'],
  ['para você', 'para ti'],
]

// O \b do JavaScript não conhece letras acentuadas, daí as fronteiras explícitas.
const LETRA = '[\\wÀ-ÖØ-öø-ÿ]'
const REGRAS = TROCAS.map(
  ([de, para]) => [new RegExp(`(?<!${LETRA})${de}(?!${LETRA})`, 'gi'), para] as const,
)

export function corrigirBrasileirismos(texto: string): string {
  return REGRAS.reduce(
    (atual, [regra, para]) =>
      atual.replace(regra, (achado: string, ...grupos: unknown[]) => {
        const novo = para.replace('$1', typeof grupos[0] === 'string' ? grupos[0] : '')
        const maiuscula = achado[0] !== achado[0].toLowerCase()
        return maiuscula ? novo[0].toUpperCase() + novo.slice(1) : novo
      }),
    texto,
  )
}
