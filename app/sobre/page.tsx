import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, FlaskConical, RefreshCw, Globe } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Sobre o Projeto',
  description:
    'Performance Running é uma base de conhecimento científico gratuita sobre corrida, trail running e atletismo. Artigos fundamentados em investigação científica publicada.',
  alternates: { canonical: 'https://www.performancerunning.pt/sobre' },
}

const pillars = [
  {
    icon: <FlaskConical className="w-5 h-5 text-[#0a7a55]" />,
    title: 'Rigor Científico',
    desc: 'Os artigos assentam em investigação publicada em revistas com revisão por pares, com preferência por revisões sistemáticas e meta-análises. Quando um conselho é só prática de treino, ou quando não há estudos, dizemo-lo.',
  },
  {
    icon: <BookOpen className="w-5 h-5 text-[#0a7a55]" />,
    title: 'Acesso Livre',
    desc: 'Todo o conteúdo é gratuito e de acesso livre. Acreditamos que o conhecimento científico sobre saúde e performance deve estar disponível para todos.',
  },
  {
    icon: <RefreshCw className="w-5 h-5 text-[#0a7a55]" />,
    title: 'Atualização Diária',
    desc: 'Novos artigos publicados todos os dias. Tópicos rotativos que cobrem todas as áreas da corrida — do 5km ao ultra trail, da biomecânica à psicologia desportiva.',
  },
  {
    icon: <Globe className="w-5 h-5 text-[#0a7a55]" />,
    title: 'Em Português',
    desc: 'A maioria da literatura científica sobre corrida existe em inglês. Traduzimos e adaptamos esse conhecimento para português europeu, tornando-o acessível a todos.',
  },
]

const areas = [
  'Fisiologia do Exercício', 'Biomecânica da Corrida', 'Nutrição Desportiva',
  'Metodologias de Treino', 'Periodização', 'Recuperação e Sono',
  'Psicologia Desportiva', 'Prevenção de Lesões', 'Trail Running',
  'Ultra Endurance', 'Corrida de Montanha', 'Atletismo e Pista',
]

export default function SobrePage() {
  return (
    <>
      {/* Hero — backgroundColor de reserva + gradiente com valores rgba() entre
          parêntesis retos em vez do modificador "/97" do Tailwind: confirmado
          via inspeção do CSS compilado do site ao vivo que "from-[#f6f8f5]/97",
          "via-[#f6f8f5]/88" etc. (opacidades fora da escala por defeito do
          Tailwind) NÃO estavam a ser geradas — a regra `background-image`
          resultante ficava `none`, ou seja, esta secção (e a de baixo) nunca
          estiveram realmente escurecidas em produção, apesar do código
          "parecer" correto. Os valores rgba() explícitos entre colchetes
          contornam esse problema por completo. */}
      <section
        className="relative pt-32 pb-24 border-b border-white/5 overflow-hidden"
        style={{
          backgroundColor: '#06110c',
          backgroundImage: 'url(https://www.performancerunning.pt/pool-images/photo-1571008887538-b36bb32f4571.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center 35%',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[rgba(6,17,12,0.97)] via-[rgba(6,17,12,0.88)] to-[rgba(6,17,12,0.6)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06110c] via-transparent to-transparent" />
        <div className="absolute top-1/2 right-1/4 w-[400px] h-[400px] bg-brand-green/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="relative mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-brand-green text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-5">
              Sobre o Projeto
            </p>
            <h1
              className="font-display text-white leading-none mb-8"
              style={{ fontSize: 'clamp(3rem, 8vw, 6rem)' }}
            >
              CIÊNCIA DA CORRIDA<br />
              <span className="text-brand-green">PARA TODOS.</span>
            </h1>
            <p className="text-white/50 text-lg leading-relaxed max-w-2xl mb-6">
              O <strong className="text-white">Performance Running</strong> é uma base de conhecimento científico gratuita
              dedicada à corrida, trail running e atletismo. O nosso objetivo é simples:
              tornar a investigação científica sobre corrida acessível a qualquer atleta,
              em português, de forma clara e rigorosa.
            </p>
            <p className="text-white/40 leading-relaxed max-w-2xl">
              Os artigos assentam em estudos publicados em revistas científicas internacionais,
              com as referências no fim. A exceção são alguns guias de acessórios, para os quais
              não há investigação: aí indicamos as fontes usadas. Tudo para que possas verificar, aprofundar
              e desenvolver o teu próprio pensamento crítico sobre treino e performance.
            </p>
          </div>
        </div>
      </section>

      {/* Pilares */}
      <section
        className="relative py-24 overflow-hidden"
        style={{
          backgroundImage: 'url(https://www.performancerunning.pt/pool-images/photo-1727094141271-9bea5bc8c757.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'scroll',
        }}
      >
        <div className="absolute inset-0 bg-[#f6f8f5]" />
        <div className="relative mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <div className="mb-14">
            <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-3">
              Os Nossos Princípios
            </p>
            <h2
              className="font-display text-[#14201a] leading-none"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)' }}
            >
              COMO TRABALHAMOS
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((p) => (
              <div key={p.title} className="group p-6 rounded-[20px] border border-[#dde6df] hover:border-[#0a7a55]/20 bg-white transition-all card-hover">
                <div className="w-10 h-10 rounded-lg bg-brand-green/10 flex items-center justify-center mb-5">
                  {p.icon}
                </div>
                <h3 className="font-black text-[#14201a] mb-3 text-sm">{p.title}</h3>
                <p className="text-[#4c5d54] text-xs leading-relaxed group-hover:text-[#0a7a55] transition-colors">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Áreas */}
      <section
        className="relative py-24 border-y border-[#dde6df] overflow-hidden"
        style={{
          backgroundImage: 'url(https://www.performancerunning.pt/pool-images/photo-1461897104016-0b3b00cc81ee.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-[#f6f8f5]" />
        <div className="relative mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <div className="mb-14">
            <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-3">
              Temas Abordados
            </p>
            <h2
              className="font-display text-[#14201a] leading-none"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)' }}
            >
              ÁREAS DE CONHECIMENTO
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {areas.map((a) => (
              <span
                key={a}
                className="px-4 py-2 rounded-full border border-[#dde6df] text-[#4c5d54] text-sm font-medium hover:border-[#0a7a55]/30 hover:text-[#0a7a55] transition-all"
              >
                {a}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Sobre as referências — causa raiz real encontrada por inspeção direta
          do CSS compilado no site ao vivo: as classes de degradê do Tailwind
          com opacidade fora da escala por defeito (from-[#f6f8f5]/97, via-[#f6f8f5]/94,
          to-[#f6f8f5]/92) nunca chegavam a gerar `background-image` nenhum —
          ficava `none`, ou seja, esta secção NUNCA esteve realmente escurecida
          em produção. Corrigido com valores rgba() explícitos entre colchetes,
          que contornam esse problema. "CADA ARTIGO" também deixou de usar
          opacidade quase invisível (/25) — passou para /55. */}
      <section
        className="relative py-24 overflow-hidden"
        style={{
          backgroundColor: '#f6f8f5',
          backgroundImage: 'url(https://www.performancerunning.pt/pool-images/photo-1590012314607-cda9d9b699ae.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'scroll',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(246,248,245,0.97)] via-[rgba(246,248,245,0.94)] to-[rgba(246,248,245,0.92)]" />
        <div className="relative mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-3">
              Transparência
            </p>
            <h2
              className="font-display text-[#14201a] leading-none mb-8"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)' }}
            >
              REFERÊNCIAS EM<br />
              <span className="text-[#4c5d54]">CADA ARTIGO</span>
            </h2>
            <div className="space-y-5 text-[#4c5d54] leading-relaxed">
              <p>
                Os artigos do Performance Running terminam com uma secção de referências
                bibliográficas ou, nos guias de acessórios sem estudos publicados, com as fontes usadas. As referências seguem o formato APA e incluem sempre
                o DOI (Digital Object Identifier) quando disponível, permitindo o acesso direto ao estudo original.
              </p>
              <p>
                As fontes incluem revistas científicas de referência como o <em className="text-[#4c5d54]">Journal of Applied Physiology</em>,
                o <em className="text-[#4c5d54]">Medicine & Science in Sports & Exercise</em>,
                o <em className="text-[#4c5d54]">International Journal of Sports Physiology and Performance</em>,
                entre muitas outras publicações indexadas.
              </p>
              <p>
                Transparência comercial: o conteúdo é gratuito e a leitura não está atrás de paywall. Algumas
                páginas de equipamento incluem links de afiliado (por exemplo, para a i-Run): se comprares
                através deles, podemos receber uma comissão sem custo adicional para ti. Essa comissão ajuda
                a manter o site, mas não compra notas nem posições — nenhuma marca paga para aparecer aqui e
                as análises editoriais distinguem-se de testes físicos próprios.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-brand-green text-black text-sm font-black rounded-full hover:bg-brand-green/90 transition-all hover:scale-105"
              >
                Explorar Artigos <ArrowRight size={15} />
              </Link>
              <Link
                href="/sobre/autor"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#dde6df] text-[#14201a] text-sm font-black rounded-full hover:border-[#0a7a55]/40 hover:text-[#0a7a55] transition-all"
              >
                Quem Escreve <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
