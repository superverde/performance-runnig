import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ENTREVISTAS_APROVADAS, ROTULO_FUNCAO, type Entrevista } from '@/lib/entrevistas'

const INTRODUCAO =
  'Por trás de cada atleta há um clube, e por trás de cada clube há pessoas que lhe dão o seu tempo. Neste espaço, presidentes e treinadores contam como trabalham, o que os faz continuar e o que falta ao atletismo nas suas terras. São conversas na primeira pessoa, publicadas com a aprovação de quem responde.'

function iniciais(nome: string): string {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? '')
    .join('')
}

function CartaoEntrevista({ entrevista }: { entrevista: Entrevista }) {
  const href = `/clubes/entrevistas/${entrevista.slug}`
  return (
    <li className="flex flex-col overflow-hidden rounded-[20px] border border-[#dde6df] bg-white">
      <Link href={href} className="group flex flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a7a55] focus-visible:ring-offset-2">
        {entrevista.fotografia ? (
          <span className="relative block aspect-[4/3] w-full overflow-hidden bg-[#06110c]">
            <Image
              src={entrevista.fotografia.src}
              alt={entrevista.fotografia.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 373px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </span>
        ) : (
          <span
            aria-hidden="true"
            className="flex aspect-[4/3] w-full items-center justify-center bg-[#06110c] font-display text-6xl leading-none text-[#2ee6a8]"
          >
            {iniciais(entrevista.nome)}
          </span>
        )}
        <span className="flex flex-1 flex-col p-6 sm:p-7">
          <span className="mb-2 text-sm font-bold uppercase tracking-wide text-[#0a7a55]">
            {ROTULO_FUNCAO[entrevista.funcao]}
          </span>
          <span className="mb-1 text-xl font-black leading-tight text-[#14201a] sm:text-2xl">{entrevista.nome}</span>
          <span className="mb-5 text-base leading-relaxed text-[#4c5d54]">{entrevista.clube}</span>
          <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-bold text-[#0a7a55] group-hover:underline">
            Ler a entrevista <ArrowRight size={15} aria-hidden="true" />
          </span>
        </span>
      </Link>
    </li>
  )
}

/**
 * Secção «Vozes dos clubes» em /clubes.
 * Fica escondida enquanto não houver uma entrevista aprovada
 * (ver lib/entrevistas.ts); nunca mostra exemplos inventados.
 */
export default function VozesDosClubes() {
  if (ENTREVISTAS_APROVADAS.length === 0) return null

  return (
    <section
      id="vozes-dos-clubes"
      aria-labelledby="vozes-dos-clubes-titulo"
      className="mx-auto max-w-[1180px] scroll-mt-28 bg-[#f6f8f5] px-4 pb-14 sm:px-6 lg:px-8"
    >
      <h2 id="vozes-dos-clubes-titulo" className="mb-3 text-2xl font-black text-[#14201a] sm:text-3xl">
        Vozes dos clubes
      </h2>
      <p className="mb-8 max-w-3xl text-base leading-relaxed text-[#4c5d54]">{INTRODUCAO}</p>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ENTREVISTAS_APROVADAS.map((entrevista) => (
          <CartaoEntrevista key={entrevista.slug} entrevista={entrevista} />
        ))}
      </ul>
    </section>
  )
}
