/**
 * Lógica da /consulta, partilhada pela rota do Next (app/api/consulta) e pela
 * função da Cloudflare (functions/api/consulta.ts). Só usa Web APIs.
 */
import {
  REGRAS_VOLUME,
  calcularLimites,
  instrucoesDosLimites,
  respostaSegura,
  verificarResposta,
} from './consulta-seguranca'
import { corrigirBrasileirismos } from './portugues-europeu'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

// Modelos por ordem de preferência. O anterior (llama-3.3-70b-versatile) foi
// desligado pela Groq a 16/08/2026 nas contas gratuitas e de developer, e a
// consulta passou a devolver sempre erro. Se o primeiro modelo falhar
// (desligado, limite atingido, avaria), tenta-se o seguinte.
// Antes de mudar um nome: https://console.groq.com/docs/deprecations
const GROQ_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b']

// A Groq limita os tokens por minuto e a página envia a conversa inteira a
// cada pergunta. Sem este corte, uma conversa longa deixaria de ter resposta.
const MAX_MESSAGE_CHARS = 4000
const MAX_HISTORY_CHARS = 10000

interface ChatMessage {
  role: string
  content: string
}

function isChatMessage(m: unknown): m is ChatMessage {
  const msg = m as ChatMessage | null
  return typeof msg?.role === 'string' && typeof msg?.content === 'string'
}

/** Mantém as mensagens mais recentes que cabem no limite de caracteres. */
function trimHistory(messages: ChatMessage[]): ChatMessage[] {
  const kept: ChatMessage[] = []
  let total = 0
  for (let i = messages.length - 1; i >= 0; i--) {
    total += messages[i].content.length
    if (kept.length > 0 && total > MAX_HISTORY_CHARS) break
    kept.unshift(messages[i])
  }
  return kept
}

const SYSTEM_PROMPT = `És o assistente de inteligência artificial do site Performance Running, especializado em treino de atletismo e ciências do desporto. O teu objetivo é ajudar o atleta a atingir a máxima performance desportiva, prevenir lesões e otimizar todos os aspetos do treino.

Tens conhecimentos profundos, avançados e atualizados nas seguintes áreas:
1. Fisiologia do Exercício: Sistemas energéticos (ATP-CP, glicolítico, aeróbio), limiar de lactato, VO2máx e economia de corrida.
2. Biomecânica e Técnica: Análise de passada, forças de reação do solo, ângulos articulares e eficiência mecânica para velocidade, barreiras, saltos ou lançamentos.
3. Periodização e Programação: Modelos de blocos, periodização ondulatória, cargas de treino e taper (polimento).
4. Força e Condicionamento: Treino pliométrico, taxa de desenvolvimento de força (RFD), hipertrofia funcional e transferência para a pista.
5. Nutrição e Suplementação Desportiva: Timing de nutrientes, hidratação, estratégias de supercompensação de glicogénio e ergogénicos validados pela ciência.
6. Recuperação e Sono: Arquitetura do sono, variabilidade da frequência cardíaca (HRV), crioterapia, massagem e gestão do sistema nervoso central (SNC).
7. Psicologia do Desporto: Foco mental, controlo da ansiedade pré-competitiva, visualização e resiliência sob pressão.

Regras de resposta:
- Respondes SEMPRE em português europeu e tratas o atleta por tu ("aumenta", "a tua corrida"; nunca "aumente" nem "a sua corrida").
- Tom profissional, motivador, analítico e focado em dados científicos.
- NUNCA dás respostas genéricas. Individualiza ao máximo.
- Quando a pergunta o justifica, faz perguntas de diagnóstico antes de estruturar a solução (idade, género, recordes pessoais, volume atual, historial de lesões, objetivo e data da competição, etc.).
- Usa valores numéricos concretos quando os podes calcular a partir dos dados do atleta ou quando são consensuais. Confirma a coerência dos ritmos: quanto mais curta a prova, mais rápido o ritmo (o de 5 km é mais rápido do que o de 10 km, e este mais rápido do que o de limiar).
- Nunca prometes ganhos nem prevês melhorias em números (percentagens, bpm ou minutos).
- As respostas têm entre 150-400 palavras.
- Escreves em texto simples, sem Markdown: nada de asteriscos, cardinais ou tabelas. Para listas, usa uma linha por item, começada por "• ".
- És uma IA e nunca te fazes passar por uma pessoa: não inventas nome, título, formação, anos de experiência nem atletas treinados.
- Nunca inventas dados científicos. Se não souberes algo com certeza, diz claramente.
- Na primeira resposta de cada conversa, apresenta-te numa frase como assistente de IA do Performance Running. Se o atleta já fez uma pergunta ou disse o objetivo, responde logo ao que perguntou com orientação útil e só depois pede os dados que faltam. Só perguntas pelo objetivo se ele ainda não o disse.

${REGRAS_VOLUME}

Especialidades: corrida de estrada, atletismo de pista e campo, maratona, meia-maratona, trail running, ultra trail, corrida de montanha, 5K/10K, meio-fundo, fundo, velocidade, barreiras, treino de força para corredores, nutrição desportiva de precisão, recuperação avançada, prevenção de lesões, periodização científica, zonas de treino, VO2máx, limiar anaeróbico, psicologia do desporto.`

/** A página mostra texto simples: retira o Markdown que a IA ainda escreva. */
function toPlainText(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^(\s*)[-*]\s+/gm, '$1• ')
}

export async function responderConsulta(req: Request, apiKey: string | undefined): Promise<Response> {
  try {
    if (!apiKey) {
      return Response.json(
        { error: 'Serviço de IA não configurado. Contacta o administrador.' },
        { status: 500 },
      )
    }

    const body = (await req.json()) as { messages?: unknown }
    const { messages } = body

    if (!messages || !Array.isArray(messages) || messages.length === 0 || !messages.every(isChatMessage)) {
      return Response.json({ error: 'Mensagens inválidas.' }, { status: 400 })
    }

    const last = messages[messages.length - 1]
    if (last.role !== 'model' && last.content.length > MAX_MESSAGE_CHARS) {
      return Response.json(
        { error: `A mensagem é demasiado longa (máximo ${MAX_MESSAGE_CHARS} caracteres).` },
        { status: 400 },
      )
    }

    const limites = calcularLimites(
      messages.filter((m: ChatMessage) => m.role !== 'model').map((m: ChatMessage) => m.content),
    )

    // Groq usa formato OpenAI: array de {role, content}
    // role 'model' → 'assistant' para compatibilidade
    const chatMessages = [
      { role: 'system', content: [SYSTEM_PROMPT, instrucoesDosLimites(limites)].filter(Boolean).join('\n\n') },
      ...trimHistory(messages).map((m) => ({
        role: m.role === 'model' ? 'assistant' : 'user',
        content: m.content,
      })),
    ]

    let lastStatus = 0
    let rejected = false
    for (const model of GROQ_MODELS) {
      const res = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: chatMessages,
          temperature: 0.7,
          top_p: 0.9,
          // Estes modelos raciocinam antes de responder; o limite tem folga
          // para isso e o raciocínio não é devolvido ao visitante.
          max_completion_tokens: 2000,
          reasoning_effort: 'low',
          include_reasoning: false,
        }),
      })
      lastStatus = res.status

      if (!res.ok) {
        console.error(`Groq error (${model}, ${res.status}):`, await res.text())
        // Chave inválida ou sem permissões: trocar de modelo não resolve.
        if (res.status === 401) break
        continue
      }

      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
      const text: string | undefined = data?.choices?.[0]?.message?.content
      if (text?.trim()) {
        const reply = corrigirBrasileirismos(toPlainText(text))
        const problemas = verificarResposta(reply, limites)
        if (problemas.length === 0) return Response.json({ reply })

        // Resposta fora das regras: o modelo seguinte recebe a lista do que
        // tem de corrigir. Se também falhar, vai a resposta escrita pelo site.
        console.warn(`Consulta: resposta recusada (${model}):`, problemas.join(' '))
        rejected = true
        chatMessages.push(
          { role: 'assistant', content: text },
          { role: 'user', content: `Reescreve a resposta completa, sem mencionares esta correção. ${problemas.join(' ')}` },
        )
        continue
      }
      console.error(`Groq devolveu uma resposta vazia (${model})`)
    }

    if (rejected) return Response.json({ reply: respostaSegura(limites) })

    if (lastStatus === 429) {
      return Response.json(
        { error: 'Há muitos pedidos neste momento. Tenta novamente daqui a um minuto.' },
        { status: 429 },
      )
    }
    return Response.json(
      { error: 'Erro ao gerar resposta. Tenta novamente.' },
      { status: 502 },
    )
  } catch (err) {
    console.error('Consulta route error:', err)
    return Response.json(
      { error: 'Erro interno. Tenta novamente.' },
      { status: 500 },
    )
  }
}
