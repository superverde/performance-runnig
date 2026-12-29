'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PartilharResultado } from '@/components/PartilharResultado'
import { lerInteiro, lerOpcao, lerPartilha, partirTempo } from '@/lib/partilha'

type DistKey = '5km' | '10km' | 'meia' | 'maratona'

const DISTS: Record<DistKey, { label: string; km: number }> = {
  '5km':      { label: '5 km',          km: 5 },
  '10km':     { label: '10 km',         km: 10 },
  'meia':     { label: 'Meia Maratona', km: 21.0975 },
  'maratona': { label: 'Maratona',      km: 42.195 },
}

type Estrategia = 'uniforme' | 'negativo'

function fmt(segundos: number): string {
  const sec = Math.round(segundos)
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${m}:${String(s).padStart(2, '0')}`
}

export function SplitsClient() {
  const [dist, setDist] = useState<DistKey>('10km')
  const [hh, setHh] = useState('0')
  const [mm, setMm] = useState('50')
  const [ss, setSs] = useState('0')
  const [estrategia, setEstrategia] = useState<Estrategia>('uniforme')
  const [rows, setRows] = useState<null | { km: string; split: string; acumulado: string }[]>(null)
  const [pedido, setPedido] = useState<null | { dist: DistKey; total: number; estrategia: Estrategia }>(null)

  // Link partilhado: preenche os campos e mostra logo a tabela.
  useEffect(() => {
    const p = lerPartilha()
    const d = lerOpcao(p, 'd', Object.keys(DISTS) as DistKey[])
    const e = lerOpcao(p, 'e', ['uniforme', 'negativo'] as const)
    const t = lerInteiro(p, 't', 600, 86399)
    if (!d || !e || t === null) return
    const partes = partirTempo(t)
    setDist(d); setEstrategia(e); setHh(partes.h); setMm(partes.m); setSs(partes.s)
    calcular(d, e, t)
  }, [])

  function calcular(dist: DistKey, estrategia: Estrategia, total: number) {
    if (total < 600) return
    const { km } = DISTS[dist]
    const nFull = Math.floor(km)
    const resto = km - nFull

    // Negative split: 1ª metade ~2% mais lenta, 2ª metade ~2% mais rápida —
    // a estratégia com melhor suporte empírico para provas de fundo.
    const paceMedio = total / km
    const out: { km: string; split: string; acumulado: string }[] = []
    let acc = 0
    for (let i = 1; i <= nFull; i++) {
      const frac = (i - 0.5) / km
      const fator = estrategia === 'negativo' ? 1.02 - 0.04 * frac : 1
      const split = paceMedio * fator
      acc += split
      out.push({ km: String(i), split: fmt(split), acumulado: fmt(acc) })
    }
    if (resto > 0.001) {
      const split = (total - acc)
      out.push({ km: DISTS[dist].label.includes('Meia') ? '21,1' : '42,2', split: fmt(split), acumulado: fmt(total) })
    }
    setRows(out)
    setPedido({ dist, total, estrategia })
  }

  return (
    <section className="bg-[#f6f8f5] min-h-screen bg-[#f6f8f5] text-[#14201a] pt-24 pb-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">

        <div className="mb-10">
          <Link href="/ferramentas" className="text-xs uppercase tracking-[0.25em] text-[#0a7a55] font-bold mb-3 inline-block hover:text-[#0a7a55] transition-colors">
            ← Ferramentas
          </Link>
          <h1 className="text-4xl sm:text-5xl font-display font-black text-[#14201a] tracking-tight mb-4" style={{ fontStyle: 'italic' }}>
            TABELA DE PASSAGENS
          </h1>
          <p className="text-[#4c5d54] text-base max-w-xl">
            Define o teu tempo alvo e recebe os tempos de passagem km a km — com ritmo uniforme ou negative split (segunda metade mais rápida). Ideal para escrever no braço ou memorizar antes da prova.
          </p>
        </div>

        <div className="bg-white border border-[#dde6df] rounded-[20px] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="text-xs uppercase tracking-widest text-[#4c5d54] font-bold block mb-2">Distância</label>
              <select value={dist} onChange={e => setDist(e.target.value as DistKey)}
                className="bg-white border border-[#dde6df] rounded-lg px-3 py-2.5 text-[#14201a] text-sm focus:outline-none focus:border-[#0a7a55] transition-colors cursor-pointer">
                {(Object.keys(DISTS) as DistKey[]).map(k => (
                  <option key={k} value={k} className="bg-[#f6f8f5]">{DISTS[k].label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-[#4c5d54] font-bold block mb-2">Tempo alvo (h : min : s)</label>
              <div className="flex gap-1.5 items-center">
                <input type="number" value={hh} onChange={e => setHh(e.target.value)} min={0} max={9}
                  className="w-14 text-center bg-white border border-[#dde6df] rounded-lg px-2 py-2.5 text-[#14201a] text-sm font-mono focus:outline-none focus:border-[#0a7a55] transition-colors" />
                <span className="text-[#71837a]">:</span>
                <input type="number" value={mm} onChange={e => setMm(e.target.value)} min={0} max={59}
                  className="w-14 text-center bg-white border border-[#dde6df] rounded-lg px-2 py-2.5 text-[#14201a] text-sm font-mono focus:outline-none focus:border-[#0a7a55] transition-colors" />
                <span className="text-[#71837a]">:</span>
                <input type="number" value={ss} onChange={e => setSs(e.target.value)} min={0} max={59}
                  className="w-14 text-center bg-white border border-[#dde6df] rounded-lg px-2 py-2.5 text-[#14201a] text-sm font-mono focus:outline-none focus:border-[#0a7a55] transition-colors" />
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-[#4c5d54] font-bold block mb-2">Estratégia</label>
              <div className="flex gap-2">
                {([['uniforme', 'Uniforme'], ['negativo', 'Negative Split']] as [Estrategia, string][]).map(([v, l]) => (
                  <button key={v} onClick={() => setEstrategia(v)}
                    className={`px-4 py-2.5 rounded-lg text-sm font-bold transition-all ${
                      estrategia === v ? 'bg-brand-green text-black' : 'bg-white text-[#4c5d54] border border-[#dde6df] hover:text-[#0a7a55]'
                    }`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={() => calcular(dist, estrategia, (parseInt(hh, 10) || 0) * 3600 + (parseInt(mm, 10) || 0) * 60 + (parseInt(ss, 10) || 0))}
              className="px-6 py-2.5 bg-brand-green text-black text-sm font-black rounded-lg hover:bg-[#e2f7ee] transition-colors">
              GERAR TABELA
            </button>
          </div>

          {rows && pedido && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-[480px] overflow-y-auto pr-1">
                {rows.map((r) => (
                  <div key={r.km} className="p-3 rounded-[20px] border border-[#dde6df] bg-white">
                    <div className="text-xs font-mono text-[#0a7a55] uppercase tracking-wider mb-1">Km {r.km}</div>
                    <div className="font-mono text-[#14201a] text-lg leading-none">{r.acumulado}</div>
                    <div className="text-xs font-mono text-[#71837a] mt-1">parcial {r.split}</div>
                  </div>
                ))}
              </div>
              <PartilharResultado
                texto={`Tabela de passagens para ${DISTS[pedido.dist].label} em ${fmt(pedido.total)} (${pedido.estrategia === 'negativo' ? 'negative split' : 'ritmo uniforme'}):`}
                parametros={{ d: pedido.dist, e: pedido.estrategia, t: pedido.total }}
              />
              <p className="text-[#4c5d54] text-sm leading-relaxed">
                {pedido.estrategia === 'negativo'
                  ? 'Negative split: começa ~2% mais lento que o ritmo médio e acaba ~2% mais rápido — uma forma simples de evitar partir depressa demais, o que nos corredores recreativos se associa a acabar mais lento (Smyth, 2018, doi.org/10.3233/JSA-170205).'
                  : 'Ritmo uniforme: o mesmo parcial em todos os quilómetros. Em esforços com mais de dois minutos, distribuir o ritmo de forma regular pode melhorar o tempo (Abbiss e Laursen, 2008, doi.org/10.2165/00007256-200838030-00004). Em provas com desnível, ajusta mentalmente ±5-10 s/km nas subidas e descidas.'}
              </p>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          <Link href="/ferramentas" className="text-xs px-3 py-1.5 rounded-full border border-[#dde6df] text-[#4c5d54] hover:border-[#0a7a55]/40 hover:text-[#0a7a55] transition-all">Calculadora VDOT</Link>
          <Link href="/ferramentas/zonas-fc" className="text-xs px-3 py-1.5 rounded-full border border-[#dde6df] text-[#4c5d54] hover:border-[#0a7a55]/40 hover:text-[#0a7a55] transition-all">Zonas de FC</Link>
          <Link href="/calendario" className="text-xs px-3 py-1.5 rounded-full border border-[#dde6df] text-[#4c5d54] hover:border-[#0a7a55]/40 hover:text-[#0a7a55] transition-all">Calendário de Provas</Link>
        </div>
      </div>
    </section>
  )
}
