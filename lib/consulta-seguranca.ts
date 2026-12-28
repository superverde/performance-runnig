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
// Distâncias de prova: a meia e a maratona não são sugestões de treino.
const DISTANCIAS_DE_PROVA = [21, 21.1, 42, 42.2]

/** A maior distância sugerida em linhas que falam da corrida longa. */
function maiorCorridaLonga(texto: string): number {
  const linhas = texto.split('\n')
  let maior = 0
  linhas.forEach((linha, i) => {
    // O título ("Corrida longa") pode vir até três linhas antes da distância.
    if (!linhas.slice(Math.max(0, i - 3), i + 1).some((l) => FALA_DE_CORRIDA_LONGA.test(l))) return
    const semVolumes = linha.replace(VOLUME_SEMANAL, '').replace(DISTANCIA_DE_REFERENCIA, '')
    for (const m of Array.from(semVolumes.matchAll(new RegExp(NUMERO_KM, 'gi')))) {
      const km = numero(m[1])
      if (!DISTANCIAS_DE_PROVA.includes(km)) maior = Math.max(maior, km)
    }
  })
  return maior
}

/** Problemas da resposta, escritos para a IA os corrigir. Vazio se está bem. */
export function verificarResposta(resposta: string, textosDoAtleta: string[]): string[] {
  const problemas: string[] = []
  if (temPlanoPorDias(resposta)) {
    problemas.push('Escreveste um plano por dias. Dá só orientação, sem distribuir treinos por dias.')
  }

  const declarados = textosDoAtleta.flatMap(volumesSemanais)
  const atual = declarados[declarados.length - 1]
  if (atual) {
    const limite = atual * MAX_AUMENTO
    const excessivo = volumesSemanais(resposta).find((v) => v > limite + FOLGA_KM)
    if (excessivo) {
      problemas.push(
        `Falas em ${formatar(excessivo)} km por semana e, para este atleta, o máximo agora é ${formatar(limite)} km.`,
      )
    }
  }

  const longas = Array.from(textosDoAtleta.join('\n').matchAll(MAIS_LONGA_DO_ATLETA), (m) => numero(m[1]))
  const maisLonga = longas[longas.length - 1]
  if (maisLonga) {
    const limite = maisLonga * MAX_AUMENTO
    const sugerida = maiorCorridaLonga(resposta)
    if (sugerida > limite + FOLGA_KM) {
      problemas.push(
        `Sugeres ${formatar(sugerida)} km na corrida longa e, para este atleta, o máximo agora é ${formatar(limite)} km. Indica só a próxima corrida longa, sem distâncias das semanas seguintes.`,
      )
    }
  }
  return problemas
}

/** Resposta fixa para quando a IA falha a verificação duas vezes. */
export const RESPOSTA_SEGURA = `Prefiro não te indicar volumes nem um plano semanal: feitos por uma IA, sem ninguém a acompanhar-te, podem levar-te a treinar demais. Para isso, o melhor é um treinador.

Posso ajudar-te com orientação. Aumenta pouco de cada vez e evita que uma corrida passe mais de 10 % acima da mais longa do último mês.

Pergunta-me, por exemplo, que tipo de treino deves priorizar para o teu objetivo, como fazer uma sessão de séries ou como recuperar entre treinos.`
