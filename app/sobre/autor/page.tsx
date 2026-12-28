import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Flag, GraduationCap, Timer } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Sobre o Autor — Pedro Nunes',
  alternates: { canonical: 'https://www.performancerunning.pt/sobre/autor' },
  description:
    'Pedro Nunes, professor de Educação Física e corredor há 7 anos, é quem escreve e revê o conteúdo do Performance Running. Formação, percurso e forma de trabalhar.',
}

export default function AutorPage() {
  return (
    <>
      {/* Hero */}
      <section
        className="relative pt-32 pb-24 border-b border-white/5 overflow-hidden"
        style={{
          backgroundImage: 'url(https://www.performancerunning.pt/pool-images/photo-1519315901367-f34ff9154487.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center 30%',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#06110c]/97 via-[#06110c]/90 to-[#06110c]/65" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06110c] via-transparent to-transparent" />
        <div className="relative mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-brand-green text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-5">
              Quem Escreve
            </p>
            <h1
              className="font-display text-white leading-none mb-8"
              style={{ fontSize: 'clamp(3rem, 8vw, 6rem)' }}
            >
              PEDRO NUNES.
            </h1>
            <p className="text-white/70 text-lg sm:text-xl leading-relaxed max-w-2xl mb-6">
              Escrevo e reviso o conteúdo do Performance Running como <strong className="text-white">professor de Educação Física</strong> (mestrado em Ensino de Educação Física em curso) e como corredor há <strong className="text-white">7 anos</strong>.
              Não sou nenhum atleta de elite — sou um praticante sério que trata a formação técnica e a evidência científica como parte do trabalho, não como acessório.
            </p>
          </div>
        </div>
      </section>

      {/* Credenciais */}
      <section className="bg-[#f6f8f5] relative py-24 bg-[#f6f8f5]">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <div>
            <div className="max-w-3xl">
              <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-3">
                Formação
              </p>
              <h2
                className="font-display text-[#14201a] leading-none mb-8"
                style={{ fontSize: 'clamp(2.2rem, 5vw, 3.5rem)' }}
              >
                PROFESSOR,<br /><span className="text-[#71837a]">NÃO SÓ CORREDOR.</span>
              </h2>
              <div className="space-y-6 text-[#4c5d54] leading-relaxed">
                <div className="flex gap-4">
                  <GraduationCap className="w-5 h-5 text-[#0a7a55] shrink-0 mt-1" />
                  <p>
                    Professor de Educação Física, atualmente a concluir o mestrado em Ensino de Educação Física.
                    É essa formação — ler estudos, avaliar metodologia, distinguir evidência forte de moda passageira — que aplico à triagem
                    e revisão de cada artigo publicado aqui, mesmo nos que não escrevo de raiz.
                  </p>
                </div>
                <div className="flex gap-4">
                  <Timer className="w-5 h-5 text-[#0a7a55] shrink-0 mt-1" />
                  <p>
                    Corro há 7 anos, sem interrupção de época longa. Não é o mesmo que ter décadas de treino de alta competição,
                    e não finjo o contrário — mas é tempo suficiente para ter passado por lesões, planos mal feitos, e planos que finalmente resultaram.
                  </p>
                </div>
                <div className="flex gap-4">
                  <Flag className="w-5 h-5 text-[#0a7a55] shrink-0 mt-1" />
                  <p>
                    Maratona do Porto: <strong className="text-[#14201a]">3:27:02</strong>{' '}
                    <span className="text-[#4c5d54]">(tempo registado no Strava)</span>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filosofia editorial */}
      <section
        className="relative py-24 overflow-hidden"
        style={{
          backgroundImage: 'url(https://www.performancerunning.pt/pool-images/photo-1538481199705-c710c4e965fc.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'scroll',
        }}
      >
        <div className="absolute inset-0 bg-[#f6f8f5]" />
        <div className="relative mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-[#0a7a55] text-[10px] font-mono font-bold tracking-[0.3em] uppercase mb-3">
              Como Trabalho
            </p>
            <h2
              className="font-display text-[#14201a] leading-none mb-8"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)' }}
            >
              CIÊNCIA PRIMEIRO,<br /><span className="text-[#71837a]">OPINIÃO DEPOIS.</span>
            </h2>
            <div className="space-y-5 text-[#4c5d54] text-base leading-relaxed">
              <p>
                O Performance Running publica vários artigos por dia, o que só é possível com apoio de geração assistida por IA.
                Isso não substitui a supervisão editorial: as referências científicas usadas são verificadas, a estrutura e as
                afirmações técnicas são revistas, e os erros — quando aparecem, porque aparecem — são corrigidos assim que identificados,
                não escondidos.
              </p>
              <p>
                Prefiro dizer isto abertamente a fingir uma redação humana artigo a artigo que não existe. O que não abdico é do
                critério por trás: se uma afirmação não tem suporte em evidência razoável, não fica no artigo.
              </p>
            </div>

            <div className="mt-10">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-brand-green text-black text-sm font-black rounded-full hover:bg-brand-green/90 transition-all hover:scale-105"
              >
                Explorar Artigos <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
