import type { Metadata } from 'next'
import Link from 'next/link'
import { BotaoImprimir } from './BotaoImprimir'

/**
 * Checklist de prova — íman da newsletter (pedido do Pedro, 2026-12-28).
 * Entregue no email de boas-vindas e mostrado logo após subscrever.
 * Fica fora do índice do Google (noindex) para não competir com os artigos
 * do blog sobre os mesmos temas.
 *
 * Números: só os dos consensos citados no fim da página (ACSM/AND/DC 2016,
 * ISSN 2021, meta-análise de Bosquet 2007). Nada de valores próprios.
 */

const SITE_URL = 'https://www.performancerunning.pt'

export const metadata: Metadata = {
  title: 'Checklist de Prova: Semana, Véspera e Dia da Corrida',
  description: 'Checklist imprimível para a semana da prova, a véspera e o dia da corrida, com base nos consensos de nutrição e de tapering.',
  alternates: { canonical: `${SITE_URL}/recursos/checklist-prova` },
  robots: { index: false, follow: true },
}

interface Bloco {
  titulo: string
  itens: (string | JSX.Element)[]
}

const BLOCOS: Bloco[] = [
  {
    titulo: 'Nas duas semanas antes',
    itens: [
      'Reduz o volume de forma progressiva, mantendo a intensidade e a frequência das sessões. Na meta-análise de Bosquet e colegas (2007), os melhores resultados apareceram com cerca de duas semanas de redução e cortes de 41–60% no volume.',
      'Decide o equipamento da prova: sapatilhas, meias, calções, top. Tudo testado em treinos longos, nada estreado no dia.',
      'Testa nos treinos a estratégia de alimentação e de hidratação que vais usar na prova (géis, bebidas, horários).',
      'Lê o regulamento: hora de partida, levantamento do dorsal, zonas de abastecimento, tempo-limite e, no trail, material obrigatório.',
    ],
  },
  {
    titulo: 'Nos dois dias antes (provas acima de 90 minutos)',
    itens: [
      'Carga de hidratos: o consenso ACSM/AND/DC (2016) indica 10–12 g de hidratos por kg de peso por dia nas 36–48 horas antes de provas com mais de 90 minutos. Em provas mais curtas, basta manter uma alimentação normal rica em hidratos.',
      'Prefere alimentos que já conheces e com pouca fibra e gordura, para reduzir o risco de queixas intestinais.',
      'Bebe ao longo do dia; a urina clara é um indicador prático de boa hidratação.',
    ],
  },
  {
    titulo: 'Na véspera',
    itens: [
      'Prepara tudo: dorsal e alfinetes (ou cinto porta-dorsal), chip, relógio carregado, roupa adequada à previsão do tempo, géis e bebidas.',
      'Planeia a deslocação e a hora a que tens de sair de casa. Conta com filas, estacionamento e casas de banho.',
      'Revê a estratégia de ritmo. Se precisares, usa a calculadora de parciais.',
      'Trail: confirma o material obrigatório, a frontal com bateria, o corta-vento e a água de reserva.',
    ],
  },
  {
    titulo: 'No dia da prova',
    itens: [
      'Pequeno-almoço testado, 1 a 4 horas antes da partida. O consenso ACSM/AND/DC (2016) indica 1–4 g de hidratos por kg nesse período, com quantidades maiores quanto mais tempo tiveres até à partida.',
      'Cafeína, só se já a usaste em treino: a posição da ISSN (2021) indica 3–6 mg por kg cerca de 60 minutos antes. Se tens problemas cardíacos, hipertensão ou estás grávida, fala primeiro com o teu médico.',
      'Aquecimento proporcional à distância: mais curto e suave na maratona, mais completo nas provas de 5 e 10 km.',
      'Começa controlado. Os primeiros quilómetros demasiado rápidos pagam-se no fim.',
    ],
  },
  {
    titulo: 'Durante a prova',
    itens: [
      'Hidratos em provas longas, segundo o consenso ACSM/AND/DC (2016): 30–60 g por hora entre 1 e 2,5 horas de esforço, e até 90 g por hora acima de 2,5 horas, com misturas de glicose e frutose.',
      'Bebe para evitar perder mais de cerca de 2% do peso corporal, mas não bebas em excesso: ganhar peso durante a prova é sinal de que estás a beber de mais, o que aumenta o risco de hiponatremia.',
      'No calor, abranda o ritmo e refresca-te nos abastecimentos. Sinais de confusão, tonturas ou arrepios com calor são motivo para parar e pedir ajuda.',
    ],
  },
  {
    titulo: 'Depois da meta',
    itens: [
      'Continua a andar uns minutos e bebe.',
      'Come hidratos e proteína nas horas seguintes, sobretudo se voltas a treinar em breve.',
      'Regista o que correu bem e o que mudarias. É o ponto de partida para a próxima prova.',
    ],
  },
]

export default function ChecklistProvaPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pt-32 pb-24 print:pt-4 print:pb-4 print:text-black">
      <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-4 print:text-black">
        Performance Running · Checklist de prova
      </p>
      <h1 className="font-display text-[#14201a] leading-none mb-6 print:text-black" style={{ fontSize: 'clamp(2.5rem, 7vw, 4.5rem)' }}>
        CHECKLIST DE PROVA
      </h1>
      <p className="text-[#4c5d54] leading-relaxed mb-8 print:text-black">
        Da semana antes até à meta. Imprime, risca à medida que avanças e adapta à tua prova: as quantidades são
        indicações gerais dos consensos científicos, não uma prescrição individual.
      </p>
      <BotaoImprimir />

      <div className="space-y-12 mt-10">
        {BLOCOS.map((b) => (
          <section key={b.titulo} className="break-inside-avoid">
            <h2 className="text-[#14201a] text-xl font-black mb-4 print:text-black">{b.titulo}</h2>
            <ul className="space-y-3">
              {b.itens.map((item, i) => (
                <li key={i} className="flex gap-3 text-[#4c5d54] text-sm leading-relaxed print:text-black">
                  <span aria-hidden="true" className="mt-0.5 inline-block w-4 h-4 shrink-0 rounded border border-[#dde6df] print:border-black" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <nav className="mt-14 pt-8 border-t border-[#dde6df] text-sm flex flex-wrap gap-x-6 gap-y-2 print:hidden" aria-label="Leituras relacionadas">
        <Link href="/blog/carga-hidratos-protocolo-3-dias" className="text-[#0a7a55] hover:underline">Carga de hidratos →</Link>
        <Link href="/blog/pre-race-meal-refeicao-antes-prova" className="text-[#0a7a55] hover:underline">Refeição antes da prova →</Link>
        <Link href="/ferramentas/splits" className="text-[#0a7a55] hover:underline">Calculadora de parciais →</Link>
        <Link href="/calendario" className="text-[#0a7a55] hover:underline">Calendário de provas →</Link>
      </nav>

      <section className="bg-[#f6f8f5] mt-12 text-[#71837a] text-xs leading-relaxed space-y-2 print:text-black">
        <h2 className="text-[#4c5d54] font-bold uppercase tracking-widest text-[10px] print:text-black">Referências</h2>
        <p>
          Bosquet, L., Montpetit, J., Arvisais, D., &amp; Mujika, I. (2007). Effects of tapering on performance: a meta-analysis.{' '}
          <em>Medicine &amp; Science in Sports &amp; Exercise</em>, 39(8), 1358–1365. https://doi.org/10.1249/mss.0b013e31806010e0
        </p>
        <p>
          Guest, N. S., VanDusseldorp, T. A., Nelson, M. T., Grgic, J., Schoenfeld, B. J., Jenkins, N. D. M., et al. (2021).
          International Society of Sports Nutrition position stand: caffeine and exercise performance.{' '}
          <em>Journal of the International Society of Sports Nutrition</em>, 18(1), 1. https://doi.org/10.1186/s12970-020-00383-4
        </p>
        <p>
          Thomas, D. T., Erdman, K. A., &amp; Burke, L. M. (2016). Position of the Academy of Nutrition and Dietetics, Dietitians of
          Canada, and the American College of Sports Medicine: Nutrition and athletic performance.{' '}
          <em>Journal of the Academy of Nutrition and Dietetics</em>, 116(3), 501–528. https://doi.org/10.1016/j.jand.2015.12.006
        </p>
      </section>
    </div>
  )
}
