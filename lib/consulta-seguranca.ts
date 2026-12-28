/**
 * Regras de volume da /consulta, e a verificação que as faz cumprir.
 *
 * A IA dá orientação, mas não escreve planos semanais. Nos testes de
 * 28/12/2026 propôs 50 km por semana a quem corria 30 e, mesmo com um limite
 * imposto, descreveu treinos que não somavam os quilómetros que indicava.
 * Como a IA nem sempre cumpre o que lhe pedem, cada resposta é verificada.
 *
 * Limite por corrida: 10 % acima da mais longa dos últimos 30 dias. Passar
 * disso associou-se a mais lesões de sobrecarga em 5205 corredores (Frandsen
 * et al., 2025, Br J Sports Med, PMC12421110).
 * Limite semanal: 10 % é uma escolha prudente, não um valor demonstrado. Em
 * 874 principiantes, só acima de 30 % houve tendência para mais lesões
 * (Nielsen et al., 2014, J Orthop Sports Phys Ther, 739-747).
 */
const MAX_AUMENTO = 1.1
// Folga para arredondamentos: 33,3 km contam como 33.
const FOLGA_KM = 0.5

export const REGRAS_VOLUME = `Volume e planos (regras obrigatórias):
- Não escreves planos semanais nem calendários de treino por dias, mesmo que te peçam. Nesse caso explicas, numa frase, que um plano completo deve ser feito com um treinador que acompanhe o atleta, e dás orientação útil: que tipos de treino priorizar, para que serve cada um, um ou dois exemplos de sessão e como progredir.
- Nunca propões um volume semanal mais de 10 % acima do atual. Se não souberes o atual, não indicas quilómetros por semana.
- Nenhuma corrida deve passar mais de 10 % acima da mais longa dos últimos 30 dias. Se não souberes qual foi, perguntas antes de sugerires a distância da corrida longa. Indicas só a distância da próxima corrida longa, nunca as das semanas seguintes.
- Num exemplo de sessão, indicas o aquecimento, as repetições e a recuperação, sem dares o total de quilómetros.
- A corrida longa é em ritmo fácil, em que se consegue conversar.
- Não usas nem citas o rácio agudo/crónico.`

const numero = (s: string): number => parseFloat(s.replace(',', '.'))
const formatar = (n: number): string => (Math.round(n * 10) / 10).toString().replace('.', ',')

const VOLUME_SEMANAL =
  /(?:\d+(?:[.,]\d+)?\s*(?:km)?\s*(?:-|–|‑|a|e)\s*)?(\d+(?:[.,]\d+)?)\s*(?:km|quil[óo]metros)\s*(?:por\s+semana|\/\s*semana|\/\s*sem\b|semanais|semanalmente|à\s+semana)/gi

/** Volumes semanais referidos num texto; num intervalo, conta o valor maior. */
function volumesSemanais(texto: string): number[] {
  return Array.from(texto.matchAll(VOLUME_SEMANAL), (m) => numero(m[1]))
}

// "Segunda-feira", "Segunda:" ou o dia a abrir a linha. Não apanha "segunda
// série" nem "quarta semana" a meio de uma frase.
const DIA_DA_SEMANA =
  /(?:^[\s•\d.)]*(segunda|ter[çc]a|quarta|quinta|sexta)(?=\s*[:(–—-]|\s*$)|(segunda|ter[çc]a|quarta|quinta|sexta)(?=[-‑\s]feira|\s*:)|(s[áa]bado|domingo))/gim
const DIA_NUMERADO = /^[\s•]*(?:treino|dia|sess[ãa]o)\s+\d/gim

function temPlanoPorDias(texto: string): boolean {
  const dias = new Set(
    Array.from(texto.matchAll(DIA_DA_SEMANA), (m) => (m[1] ?? m[2] ?? m[3]).toLowerCase()),
  )
  return dias.size >= 3 || (texto.match(DIA_NUMERADO) ?? []).length >= 3
}

const NUMERO_KM = '(\\d+(?:[.,]\\d+)?)\\s*(?:km|quil[óo]metros)'
// "a mais longa foi 7 km", "corrida mais longa do último mês: 12 km"
const MAIS_LONGA_DO_ATLETA = new RegExp(`(?:mais\\s+longa|mais\\s+longo|maior\\s+corrida)[^.;\\n\\d]{0,60}?${NUMERO_KM}`, 'gi')
const FALA_DE_CORRIDA_LONGA = /corridas?\s+(?:mais\s+)?longas?|long[ãa]o|long\s+run|corrida\s+cont[íi]nua/i
// "ritmo de 10 km", "tempos nos 5 km e 10 km": referência, não distância a correr.
const DISTANCIA_DE_REFERENCIA = new RegExp(`(?:ritmo|prova|tempo|objetivo|recorde)[^.,;\\n\\d]{0,20}${NUMERO_KM}(?:\\s*(?:,|e|ou)\\s*(?:nos\\s+)?${NUMERO_KM})*`, 'gi')
// Meia maratona e maratona (21,0975 e 42,195 km, com arredondamentos): são
// distâncias de prova, não sugestões de treino.
const ehDistanciaDeProva = (km: number): boolean => (km >= 21 && km <= 21.1) || (km >= 42 && km <= 42.2)

// "o total da semana não passa de 44 km": é volume semanal, já verificado à parte.
const FALA_DE_VOLUME = /volume|semana(?:l|is)|km\s+atuais|(?:por|da|na)\s+semana(?!\s*\d)|\btotal|\bsoma\b|restantes/i

/**
 * A maior distância sugerida em linhas que falam da corrida longa. O máximo
 * semanal, que o próprio site dá à IA, não conta: aparece muitas vezes ao lado.
 */
function maiorCorridaLonga(texto: string, maximoSemanal?: number): number {
  const linhas = texto.split('\n')
  let maior = 0
  linhas.forEach((linha, i) => {
    // O título ("Corrida longa") pode vir até três linhas antes da distância.
    if (!linhas.slice(Math.max(0, i - 3), i + 1).some((l) => FALA_DE_CORRIDA_LONGA.test(l))) return
    // Frase a frase e vírgula a vírgula, sem partir números como "7,7".
    for (const parte of linha.replace(DISTANCIA_DE_REFERENCIA, '').split(/[;:!?]|[.,](?!\d)/)) {
      if (FALA_DE_VOLUME.test(parte)) continue
      for (const m of Array.from(parte.matchAll(new RegExp(NUMERO_KM, 'gi')))) {
        const km = numero(m[1])
        if (km !== maximoSemanal && !ehDistanciaDeProva(km)) maior = Math.max(maior, km)
      }
    }
  })
  return maior
}

export interface Limites {
  /** Volume semanal que o atleta indicou, e o máximo a sugerir. */
  semana?: { atual: number; maximo: number }
  /** Corrida mais longa que o atleta indicou, e o máximo da próxima. */
  longa?: { atual: number; maximo: number }
}

// Arredonda para baixo, a uma casa decimal; o 1e-9 evita que 12 × 1,1 dê 13,1.
const comAumento = (km: number): number => Math.floor(km * MAX_AUMENTO * 10 + 1e-9) / 10

/** Limites calculados pelo site a partir do que o atleta escreveu. */
export function calcularLimites(textosDoAtleta: string[]): Limites {
  const texto = textosDoAtleta.join('\n')
  // Conta o último valor indicado, porque o atleta pode corrigir-se.
  const semana = volumesSemanais(texto).pop()
  const longa = Array.from(texto.matchAll(MAIS_LONGA_DO_ATLETA), (m) => numero(m[1])).pop()
  return {
    semana: semana ? { atual: semana, maximo: comAumento(semana) } : undefined,
    longa: longa ? { atual: longa, maximo: comAumento(longa) } : undefined,
  }
}

/** Diz à IA os valores já calculados, para não ter de fazer as contas. */
export function instrucoesDosLimites({ semana, longa }: Limites): string {
  const linhas: string[] = []
  if (longa) {
    linhas.push(`- Próxima corrida longa: até ${formatar(longa.maximo)} km (a mais longa que o atleta indicou foi ${formatar(longa.atual)} km).`)
  }
  if (semana) {
    linhas.push(`- Volume semanal: até ${formatar(semana.maximo)} km por semana (o atleta corre ${formatar(semana.atual)}).`)
  }
  if (linhas.length === 0) return ''
  return `Valores calculados pelo site para este atleta. Quando falares da distância da corrida longa ou dos quilómetros por semana, usa só estes, sem outros números nem metas para mais tarde:\n${linhas.join('\n')}`
}

/** Problemas da resposta, escritos para a IA os corrigir. Vazio se está bem. */
export function verificarResposta(resposta: string, { semana, longa }: Limites): string[] {
  const problemas: string[] = []
  if (temPlanoPorDias(resposta)) {
    problemas.push('Escreveste um plano por dias. Dá só orientação, sem distribuir treinos por dias.')
  }

  const excessivo = semana && volumesSemanais(resposta).find((v) => v > semana.maximo + FOLGA_KM)
  if (semana && excessivo) {
    problemas.push(
      `Falas em ${formatar(excessivo)} km por semana e, para este atleta, o máximo agora é ${formatar(semana.maximo)} km.`,
    )
  }

  const sugerida = longa ? maiorCorridaLonga(resposta, semana?.maximo) : 0
  if (longa && sugerida > longa.maximo + FOLGA_KM) {
    problemas.push(
      `Sugeres ${formatar(sugerida)} km na corrida longa e, para este atleta, o máximo agora é ${formatar(longa.maximo)} km. Indica só a próxima corrida longa, sem distâncias das semanas seguintes.`,
    )
  }
  return problemas
}

/**
 * Resposta escrita pelo site para quando a IA falha a verificação duas vezes.
 * Usa os valores calculados, para o atleta não ficar sem resposta útil.
 */
export function respostaSegura({ semana, longa }: Limites): string {
  const partes = [
    'Não te dou um plano semanal completo: feito por uma IA, sem ninguém a acompanhar-te, pode levar-te a treinar demais. Para isso, o melhor é um treinador. Posso, sim, orientar-te.',
  ]
  partes.push(
    longa
      ? `Como a tua corrida mais longa foi de ${formatar(longa.atual)} km, faz a próxima corrida longa até ${formatar(longa.maximo)} km, em ritmo fácil, em que consigas conversar. É um aumento de 10 % no máximo. Depois de a fazeres, calcula a seguinte da mesma forma.`
      : 'Na corrida longa, evita passar mais de 10 % acima da mais longa dos últimos 30 dias. Se me disseres quantos quilómetros teve, digo-te até onde podes ir na próxima.',
  )
  if (semana) {
    partes.push(
      `Corres ${formatar(semana.atual)} km por semana. Por prudência, não passes agora dos ${formatar(semana.maximo)} km por semana.`,
    )
  }
  partes.push(
    'Pergunta-me, por exemplo, que tipo de treino deves priorizar para o teu objetivo, como fazer uma sessão de séries ou como recuperar entre treinos.',
  )
  return partes.join('\n\n')
}
