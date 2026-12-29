import { NextRequest } from 'next/server'
import { responderConsulta } from '@/lib/consulta'

export const runtime = 'edge'

export async function POST(req: NextRequest) {
  return responderConsulta(req, process.env.GROQ_API_KEY)
}
