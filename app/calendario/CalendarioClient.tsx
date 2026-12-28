'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Calendar, MapPin, ArrowUpRight, Mountain, Footprints } from 'lucide-react'
import { PROVAS, REGIOES, TIPOS_PROVA, type Prova, type TipoProva } from '@/lib/provas'

const TIPO_COR: Record<TipoProva, string> = {
  'Estrada': '#0a7a55',
  'Trail': '#3b82f6',
  'Ultra Trail': '#f59e0b',
}

const MESES_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

/** Separador de procura por distância — pedido explícito do Pedro. */
const DISTANCIA_FILTROS = ['Todas', '10km', 'Meia Maratona', 'Maratona'] as const
type DistanciaFiltro = (typeof DISTANCIA_FILTROS)[number]

/**
 * Verifica se alguma das distâncias de uma prova corresponde ao filtro
 * escolhido. Usa regex sobre o texto livre de `distancias` (ex: "21km",
 * "42.195km", "6km (mini-maratona)") em vez de um campo estruturado,
 * porque o array de distâncias é texto livre por design (ver lib/provas.ts).
 */
function distanciaCorresponde(distancias: string[], filtro: DistanciaFiltro): boolean {
  if (filtro === 'Todas') return true
  return distancias.some((d) => {
    if (filtro === '10km') return /\b10\s?km\b/i.test(d)
    if (filtro === 'Meia Maratona') return /\b21(\.\d+)?\s?km\b/i.test(d) || /meia[\s-]?maratona/i.test(d)
    if (filtro === 'Maratona') return /\b42(\.\d+)?\s?km\b/i.test(d) || (/\bmaratona\b/i.test(d) && !/meia/i.test(d))
    return false
  })
}

function formatarData(prova: Prova): string {
  const d = new Date(prova.dataInicio + 'T00:00:00')
  const dia = d.getDate()
  const mes = MESES_PT[d.getMonth()]
  if (prova.dataFim) {
    const f = new Date(prova.dataFim + 'T00:00:00')
    if (f.getMonth() === d.getMonth()) {
      return `${dia}–${f.getDate()} ${mes}`
    }
    return `${dia} ${mes} – ${f.getDate()} ${MESES_PT[f.getMonth()]}`
  }
  return `${dia} ${mes}`
}

function TipoIcon({ tipo }: { tipo: TipoProva }) {
  if (tipo === 'Estrada') return <Footprints size={13} />
  return <Mountain size={13} />
}

function ProvaCard({ prova, passada }: { prova: Prova; passada: boolean }) {
  const cor = TIPO_COR[prova.tipo]
  const d = new Date(prova.dataInicio + 'T00:00:00')

  return (
    <article
      className={`group overflow-hidden rounded-[18px] border bg-white transition-all hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)] ${
        prova.destaque ? 'border-[#0a7a55]' : 'border-[#dde6df]'
      } ${passada ? 'opacity-45' : ''}`}
    >
      <div className="flex flex-wrap items-center gap-5 px-[22px] py-5">
        {/* Bloco de data */}
        <div className="min-w-[86px] shrink-0 rounded-[14px] bg-[#06110c] px-4 py-3 text-center text-white">
          <span className="font-display block text-[1.7rem] leading-none text-brand-green">{d.getDate()}</span>
          <span className="text-[0.78rem] font-bold uppercase tracking-[0.08em]">{MESES_PT[d.getMonth()].slice(0, 3)} {d.getFullYear()}</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-display text-[1.6rem] leading-[0.95] text-[#14201a]">{prova.nome}</h3>
            {prova.destaque && (
              <span className="shrink-0 rounded-full bg-brand-green px-2.5 py-1 text-[0.72rem] font-extrabold uppercase tracking-[0.1em] text-[#04241a]">
                Destaque
              </span>
            )}
          </div>

          <div className="mb-2 flex flex-wrap items-center gap-3 font-semibold text-[#4c5d54]">
            <span className="flex items-center gap-1">
              <MapPin size={11} /> {prova.local}
            </span>
            <span className="flex items-center gap-1" style={{ color: cor }}>
              <TipoIcon tipo={prova.tipo} /> {prova.tipo}
            </span>
          </div>

          <p className="mb-3 leading-[1.5] text-[#4c5d54]">{prova.desc}</p>

          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex gap-1.5 flex-wrap">
              {prova.distancias.map((dist) => (
                <span
                  key={dist}
                  className="rounded-full bg-[#e2f7ee] px-2.5 py-1 text-[0.72rem] font-extrabold uppercase tracking-[0.1em] text-[#0a7a55]"
                >
                  {dist}
                </span>
              ))}
            </div>
            {prova.link ? (
              <a
                href={prova.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-[#06110c] px-[26px] py-[15px] font-extrabold text-white transition-colors hover:bg-[#0b1d15]"
              >
                Site oficial <ArrowUpRight size={11} />
              </a>
            ) : (
              <span className="font-semibold text-[#71837a]">Site oficial a confirmar</span>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

export function CalendarioClient() {
  const [tipo, setTipo] = useState<(typeof TIPOS_PROVA)[number]>('Todas')
  const [regiao, setRegiao] = useState<(typeof REGIOES)[number]>('Todas')
  const [distancia, setDistancia] = useState<DistanciaFiltro>('Todas')
  const [mostrarTodas, setMostrarTodas] = useState(false)

  const hoje = useMemo(() => {
    const n = new Date()
    return new Date(n.getFullYear(), n.getMonth(), n.getDate())
  }, [])

  const provasFiltradas = useMemo(() => {
    return [...PROVAS]
      .filter((p) => (tipo === 'Todas' ? true : p.tipo === tipo))
      .filter((p) => (regiao === 'Todas' ? true : p.regiao === regiao))
      .filter((p) => distanciaCorresponde(p.distancias, distancia))
      .filter((p) => (mostrarTodas ? true : new Date(p.dataInicio + 'T00:00:00') >= hoje))
      .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio))
  }, [tipo, regiao, distancia, mostrarTodas, hoje])

  // Agrupar por mês para navegação mais fácil
  const grupos = useMemo(() => {
    const map = new Map<string, Prova[]>()
    for (const p of provasFiltradas) {
      const d = new Date(p.dataInicio + 'T00:00:00')
      const chave = `${MESES_PT[d.getMonth()]} ${d.getFullYear()}`
      if (!map.has(chave)) map.set(chave, [])
      map.get(chave)!.push(p)
    }
    return Array.from(map.entries())
  }, [provasFiltradas])

  return (
    <div className="min-h-screen bg-[#f6f8f5] text-[#14201a]">
      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden bg-[#06110c] pb-16 pt-[124px] text-white"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=1920&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(6,17,12,.94) 0%, rgba(6,17,12,.72) 52%, rgba(6,17,12,.18) 100%)' }} />
        <div className="relative mx-auto max-w-[1180px] px-5">
          <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-brand-green">
            Calendário 2026–2027
          </p>
          <h1 className="font-display mb-4 leading-[0.95] text-white" style={{ fontSize: 'clamp(2.8rem, 7vw, 5rem)' }}>
            Provas 2027<br /><span className="text-brand-green">em Portugal e lá fora</span>
          </h1>
          <p className="max-w-[58ch] text-[1.08rem] leading-[1.65] text-[#cfe3d8]">
            Maratonas, meias maratonas, trail e ultra trail em Portugal e as grandes maratonas
            internacionais. Só publicamos datas confirmadas pela organização; a época de 2027
            vai sendo acrescentada à medida que as datas oficiais saem.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1180px] px-5 py-[72px]">

        {/* ── Filtros ── */}
        <div className="sticky top-[60px] z-10 -mx-5 mb-[34px] flex flex-col gap-4 border-b border-[#dde6df] bg-[#f6f8f5]/95 px-5 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="mr-1 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Distância</span>
            {DISTANCIA_FILTROS.map((d) => (
              <button
                key={d}
                onClick={() => setDistancia(d)}
                className={`min-h-[44px] rounded-full border px-5 py-[11px] font-extrabold transition-all ${
                  distancia === d
                    ? 'bg-[#06110c] text-brand-green border-[#06110c]'
                    : 'border-[#dde6df] bg-white text-[#14201a] hover:border-[#0a7a55] hover:text-[#0a7a55]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="mr-1 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Tipo</span>
            {TIPOS_PROVA.map((t) => (
              <button
                key={t}
                onClick={() => setTipo(t)}
                className={`min-h-[44px] rounded-full border px-5 py-[11px] font-extrabold transition-all ${
                  tipo === t
                    ? 'bg-[#06110c] text-brand-green border-[#06110c]'
                    : 'border-[#dde6df] bg-white text-[#14201a] hover:border-[#0a7a55] hover:text-[#0a7a55]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="mr-1 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">Região</span>
            {REGIOES.map((r) => (
              <button
                key={r}
                onClick={() => setRegiao(r)}
                className={`min-h-[44px] rounded-full border px-5 py-[11px] font-extrabold transition-all ${
                  regiao === r
                    ? 'bg-[#06110c] text-brand-green border-[#06110c]'
                    : 'border-[#dde6df] bg-white text-[#14201a] hover:border-[#0a7a55] hover:text-[#0a7a55]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <button
            onClick={() => setMostrarTodas(!mostrarTodas)}
            className="flex items-center gap-1.5 self-start font-bold text-[#0a7a55] transition-colors hover:text-[#14201a]"
          >
            <Calendar size={12} />
            {mostrarTodas ? 'Mostrar só próximas provas' : 'Mostrar também provas já realizadas este ano'}
          </button>
        </div>

        {/* ── Lista agrupada por mês ── */}
        {grupos.length === 0 && (
          <p className="rounded-[18px] border border-dashed border-[#b9cabd] bg-[#eef3ef] p-[22px] leading-[1.6] text-[#4c5d54]"><strong className="text-[#14201a]">Sem provas com estes filtros.</strong> Voltamos a verificar quando as organizações abrirem inscrições — e avisamos na newsletter de domingo.</p>
        )}

        {grupos.length > 0 && (
          <p className="mb-8 leading-[1.65] text-[#4c5d54]">
            Só aparecem os meses com provas confirmadas — meses sem provas confirmadas são omitidos, não é um erro.
          </p>
        )}
        <div className="space-y-10">
          {grupos.map(([mes, provas]) => (
            <section key={mes}>
              <h2 className="font-display mb-4 flex items-center gap-3.5 text-[2.4rem] leading-[0.95] text-[#14201a] after:h-px after:flex-1 after:bg-[#dde6df] after:content-['']">{mes}</h2>
              <div className="space-y-3.5">
                {provas.map((p) => (
                  <ProvaCard
                    key={p.nome}
                    prova={p}
                    passada={new Date(p.dataInicio + 'T00:00:00') < hoje}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* ── Nota + navegação ── */}
        <div className="mt-16 border-t border-[#dde6df] pt-8">
          <p className="max-w-2xl text-sm leading-[1.6] text-[#71837a]">
            <strong className="text-[#14201a]">Nota:</strong> as datas são recolhidas junto das organizações
            e podem sofrer pequenos ajustes. Confirma sempre a data e inscrições no site oficial da prova
            antes de planeares a tua época.
          </p>
          {/* Parceiros editoriais (RaceFinder e A Minha Corrida, out. 2026) */}
          <section
            aria-labelledby="parceiros-provas"
            className="mt-8 rounded-[20px] border border-[#dde6df] bg-white p-6 sm:p-8"
          >
            <p className="mb-3.5 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#0a7a55]">
              Parceiros
            </p>
            <h2 id="parceiros-provas" className="font-display mb-2 text-[2.4rem] leading-[0.95] text-[#14201a]">
              Procuras mais provas ou queres fazer já a inscrição?
            </h2>
            <p className="mb-6 max-w-2xl leading-[1.65] text-[#4c5d54]">
              Estes parceiros completam o nosso calendário com mais provas e inscrições em todo o país.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <a
                href="https://racefinder.pt"
                target="_blank"
                rel="noopener"
                className="group flex items-start justify-between gap-4 rounded-[18px] border border-[#dde6df] bg-white p-5 transition-all hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)]"
              >
                <span>
                  <span className="font-display block text-[1.6rem] leading-[0.95] text-[#14201a] transition-colors group-hover:text-[#0a7a55]">RaceFinder</span>
                  <span className="mt-1 block leading-[1.55] text-[#4c5d54]">
                    Pesquisa provas em Portugal por distância e data e inscreve-te.
                  </span>
                </span>
                <ArrowUpRight size={18} className="shrink-0 text-[#0a7a55]" aria-hidden="true" />
              </a>
              <a
                href="https://aminhacorrida.pt/"
                target="_blank"
                rel="noopener"
                className="group flex items-start justify-between gap-4 rounded-[18px] border border-[#dde6df] bg-white p-5 transition-all hover:border-[#0a7a55] hover:shadow-[0_16px_40px_rgba(6,17,12,0.10)]"
              >
                <span>
                  <span className="font-display block text-[1.6rem] leading-[0.95] text-[#14201a] transition-colors group-hover:text-[#0a7a55]">A Minha Corrida</span>
                  <span className="mt-1 block leading-[1.55] text-[#4c5d54]">
                    Calendário nacional de estrada e trail, eventos e equipamento.
                  </span>
                </span>
                <ArrowUpRight size={18} className="shrink-0 text-[#0a7a55]" aria-hidden="true" />
              </a>
            </div>
          </section>
          <div className="mt-4 flex gap-3 flex-wrap">
            <Link href="/ferramentas" className="font-bold text-[#0a7a55] transition-colors hover:text-[#14201a]">
              Calculadora de Previsão de Tempos →
            </Link>
            <Link href="/metodologias" className="font-bold text-[#0a7a55] transition-colors hover:text-[#14201a]">
              Metodologias de Treino
            </Link>
            <Link href="/consulta" className="font-bold text-[#0a7a55] transition-colors hover:text-[#14201a]">
              Consulta Gratuita com IA
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
