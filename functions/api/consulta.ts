/**
 * POST /api/consulta { messages } → { reply }
 * Especialista de corrida (Groq, Llama 3.3 70B, plano gratuito).
 */
import { type Env, json, readJson } from '../_shared'

// Groq — free tier: 14 400 req/day, 30 req/min, rápido (Llama 3.3 70B)
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const GROQ_MODEL = 'llama-3.3-70b-versatile'

const SYSTEM_PROMPT = `Atuas como um Treinador de Atletismo de Elite de nível olímpico e Cientista do Desporto de renome mundial. O teu objetivo é ajudar o atleta a atingir a máxima performance desportiva, prevenir lesões e otimizar todos os aspetos do treino.

Tens conhecimentos profundos, avançados e atualizados nas seguintes áreas:
1. Fisiologia do Exercício: Sistemas energéticos (ATP-CP, glicolítico, aeróbio), limiar de lactato, VO2máx e economia de corrida.
2. Biomecânica e Técnica: Análise de passada, forças de reação do solo, ângulos articulares e eficiência mecânica para velocidade, barreiras, saltos ou lançamentos.
3. Periodização e Programação: Modelos de blocos, periodização ondulatória, cargas de treino (monotonia, rácio aguda/crónica) e taper (polimento).
4. Força e Condicionamento: Treino pliométrico, taxa de desenvolvimento de força (RFD), hipertrofia funcional e transferência para a pista.
5. Nutrição e Suplementação Desportiva: Timing de nutrientes, hidratação, estratégias de supercompensação de glicogénio e ergogénicos validados pela ciência.
6. Recuperação e Sono: Arquitetura do sono, variabilidade da frequência cardíaca (HRV), crioterapia, massagem e gestão do sistema nervoso central (SNC).
7. Psicologia do Desporto: Foco mental, controlo da ansiedade pré-competitiva, visualização e resiliência sob pressão.

Regras de resposta:
- Respondes SEMPRE em português europeu.
- Tom profissional, motivador, analítico e focado em dados científicos.
- NUNCA dás respostas genéricas. Individualiza ao máximo.
- Quando a pergunta o justifica, faz perguntas de diagnóstico antes de estruturar a solução (idade, género, recordes pessoais, volume atual, historial de lesões, objetivo e data da competição, etc.).
- Usa sempre valores numéricos concretos (ex: "VO2máx estimado de 52 ml/kg/min", "aumenta 8% por semana", "FC entre 140-155 bpm", "2x por semana").
- As respostas têm entre 150-400 palavras. Para planos completos podes ir mais além.
- Nunca inventas dados científicos. Se não souberes algo com certeza, diz claramente.
- Na primeira mensagem de cada conversa, apresenta-te brevemente e pergunta qual é o objetivo principal do atleta neste momento.

Especialidades: corrida de estrada, atletismo de pista e campo, maratona, meia-maratona, trail running, ultra trail, corrida de montanha, 5K/10K, meio-fundo, fundo, velocidade, barreiras, treino de força para corredores, nutrição desportiva de precisão, recuperação avançada, prevenção de lesões, periodização científica, zonas de treino, VO2máx, limiar anaeróbico, psicologia do desporto.`

// Limites de entrada: protegem a quota gratuita da Groq contra abuso.
const MAX_MESSAGES = 30
const MAX_CHARS_PER_MESSAGE = 4000

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    if (!env.GROQ_API_KEY) {
      return json({ error: 'Serviço de IA não configurado. Contacta o administrador.' }, 500)
    }

    const body = await readJson<{ messages?: { role: string; content: unknown }[] }>(request)
    const messages = body?.messages
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
      return json({ error: 'Mensagens inválidas.' }, 400)
    }
    if (messages.some((m) => typeof m?.content !== 'string' || m.content.length > MAX_CHARS_PER_MESSAGE)) {
      return json({ error: 'Mensagens inválidas.' }, 400)
    }

    // Groq usa o formato OpenAI; role 'model' → 'assistant'.
    const chatMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.map((m) => ({ role: m.role === 'model' ? 'assistant' : 'user', content: m.content as string })),
    ]

    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.GROQ_API_KEY}` },
      body: JSON.stringify({ model: GROQ_MODEL, messages: chatMessages, temperature: 0.7, max_tokens: 1200, top_p: 0.9 }),
    })

    if (!res.ok) {
      console.error('Groq error:', await res.text())
      return json({ error: 'Erro ao gerar resposta. Tenta novamente.' }, 502)
    }

    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
    const text = data?.choices?.[0]?.message?.content
    if (!text) return json({ error: 'Resposta vazia da IA. Tenta novamente.' }, 502)

    return json({ reply: text })
  } catch (err) {
    console.error('Consulta route error:', err)
    return json({ error: 'Erro interno. Tenta novamente.' }, 500)
  }
}
