/** POST /api/consulta { messages } → { reply }. Lógica em lib/consulta.ts. */
import type { Env } from '../_shared'
import { responderConsulta } from '../../lib/consulta'

export const onRequestPost: PagesFunction<Env> = ({ request, env }) => responderConsulta(request, env.GROQ_API_KEY)
