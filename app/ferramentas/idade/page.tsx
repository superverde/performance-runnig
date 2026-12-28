import type { Metadata } from 'next'
import { AgeGradingClient } from './AgeGradingClient'

export const metadata: Metadata = {
  title: 'Tabela de Corrida por Idade: Tempos e Calculadora',
  description:
    'Tabela de corrida por idade para 5 km, 10 km, meia e maratona, dos 30 aos 80 anos, e calculadora para saberes quanto vale o teu tempo na tua idade.',
  keywords: [
    'tabela de corrida por idade', 'age grading', 'classificação por idade corrida', 'tabela idade corrida',
    'age grade calculator', 'age grading maratona', 'performance por idade corredor',
  ],
  alternates: { canonical: 'https://www.performancerunning.pt/ferramentas/idade' },
}

export default function AgeGradingPage() {
  return <AgeGradingClient />
}
