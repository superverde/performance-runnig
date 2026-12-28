'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'

/**
 * Área pessoal do corredor (pedido do Pedro, 2026-12-28, a partir da auditoria).
 * Sem registo nem base de dados nesta fase: tudo fica em localStorage.
 * VDOT reutiliza a fórmula de Jack Daniels de /ferramentas; classificação por
 * idade reutiliza standards + curva aproximada de /ferramentas/idade
 * (não é a tabela oficial WMA — dito na página).
 */

type DistKey = '5km' | '10km' | 'meia' | 'maratona'
type Resultado = { id: string; data: string; prova: string; dist: DistKey; tempo: string }
type Perfil = {
  nome: string; idade: string; sexo: 'M' | 'F'
  recordes: Record<DistKey, string>
  objetivoDist: DistKey; objetivoTempo: string; objetivoData: string
  resultados: Resultado[]
}

const DIST: Record<DistKey, { label: string; metros: number; standardM: number; standardF: number }> = {
  '5km': { label: '5 km', metros: 5000, standardM: 769, standardF: 853 },
  '10km': { label: '10 km', metros: 10000, standardM: 1591, standardF: 1726 },
  meia: { label: 'Meia Maratona', metros: 21097, standardM: 3440, standardF: 3772 },
  maratona: { label: 'Maratona', metros: 42195, standardM: 7170, standardF: 7796 },
}
const CHAVE = 'pr-perfil-corredor-v1'
const VAZIO: Perfil = {
  nome: '', idade: '', sexo: 'M',
  recordes: { '5km': '', '10km': '', meia: '', maratona: '' },
  objetivoDist: 'maratona', objetivoTempo: '', objetivoData: '', resultados: [],
}
/** Exemplo opcional com dados oficiais do Pedro (tempo oficial, não GPS). */
const EXEMPLO: Perfil = {
  nome: 'Pedro (exemplo)', idade: '51', sexo: 'M',
  recordes: { '5km': '', '10km': '', meia: '', maratona: '3:29:00' },
  objetivoDist: 'maratona', objetivoTempo: '', objetivoData: '',
  resultados: [{ id: 'ex1', data: '', prova: 'Maratona do Porto (tempo oficial)', dist: 'maratona', tempo: '3:29:00' }],
}

function tempoParaSeg(t: string): number | null {
  const p = t.trim().split(':').map(Number)
  if (p.some(isNaN) || p.length < 2 || p.length > 3) return null
  const seg = p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]
  return seg > 0 ? seg : null
}
function fmt(seg: number): string {
  const s = Math.round(seg), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`
}
function calcVDOT(distM: number, timeMin: number): number {
  const v = distM / timeMin
  const vo2 = -4.60 + 0.182258 * v + 0.000104 * v * v
  const pct = 0.8 + 0.1894393 * Math.exp(-0.012778 * timeMin) + 0.2989558 * Math.exp(-0.1932605 * timeMin)
  return vo2 / pct
}
const ANCHORS: [number, number][] = [[18,1],[30,1],[35,.985],[40,.955],[45,.915],[50,.865],[55,.82],[60,.77],[65,.71],[70,.65],[75,.585],[80,.5],[85,.42],[90,.34],[95,.27],[100,.2]]
function ageFactor(age: number): number {
  const a = Math.min(100, Math.max(18, age))
  for (let i = 0; i < ANCHORS.length - 1; i++) {
    const [a1, f1] = ANCHORS[i], [a2, f2] = ANCHORS[i + 1]
    if (a >= a1 && a <= a2) return f1 + ((a - a1) / (a2 - a1)) * (f2 - f1)
  }
  return ANCHORS[ANCHORS.length - 1][1]
}

const inputCls = 'w-full rounded-xl border border-[#dde6df] bg-white px-3 py-2.5 text-[#14201a] outline-none focus:border-[#0a7a55]'
const labelCls = 'mb-1.5 block text-[0.72rem] font-extrabold uppercase tracking-[0.14em] text-[#4c5d54]'
const cardCls = 'rounded-[20px] border border-[#dde6df] bg-white p-6'

export function PerfilClient() {
  const [perfil, setPerfil] = useState<Perfil>(VAZIO)
  const [carregado, setCarregado] = useState(false)
  const [novo, setNovo] = useState({ data: '', prova: '', dist: '10km' as DistKey, tempo: '' })

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CHAVE)
      if (raw) setPerfil({ ...VAZIO, ...JSON.parse(raw) })
    } catch { /* browser sem localStorage */ }
    setCarregado(true)
  }, [])
  useEffect(() => {
    if (carregado) { try { localStorage.setItem(CHAVE, JSON.stringify(perfil)) } catch { /* idem */ } }
  }, [perfil, carregado])

  const analise = useMemo(() => (Object.keys(DIST) as DistKey[]).map(k => {
    const seg = tempoParaSeg(perfil.recordes[k])
    if (!seg) return { k, seg: null as number | null, vdot: null as number | null, grade: null as number | null }
    const vdot = calcVDOT(DIST[k].metros, seg / 60)
    const idade = parseInt(perfil.idade, 10)
    const grade = idade >= 5 && idade <= 100
      ? ((perfil.sexo === 'M' ? DIST[k].standardM : DIST[k].standardF) / ageFactor(idade) / seg) * 100
      : null
    return { k, seg, vdot: Math.round(vdot * 10) / 10, grade: grade ? Math.round(grade * 10) / 10 : null }
  }), [perfil])

  const melhor = analise.filter(a => a.vdot).sort((a, b) => (b.vdot ?? 0) - (a.vdot ?? 0))[0]
  const objSeg = tempoParaSeg(perfil.objetivoTempo)
  const objAtual = tempoParaSeg(perfil.recordes[perfil.objetivoDist])

  function adicionarResultado() {
    if (!novo.prova.trim() || !tempoParaSeg(novo.tempo)) return
    setPerfil(p => ({ ...p, resultados: [{ id: Date.now().toString(), ...novo }, ...p.resultados] }))
    setNovo({ data: '', prova: '', dist: '10km', tempo: '' })
  }

  return (
    <section className="mx-auto max-w-[1180px] px-5 py-12">
      <div className="mb-6 flex flex-wrap gap-3">
        <button type="button" onClick={() => setPerfil(EXEMPLO)} className="rounded-full bg-[#2ee6a8] px-5 py-2.5 text-sm font-extrabold text-[#06110c]">Ver com exemplo (Pedro, maratona 3h29)</button>
        <button type="button" onClick={() => setPerfil(VAZIO)} className="rounded-full border border-[#dde6df] bg-white px-5 py-2.5 text-sm font-extrabold text-[#14201a]">Limpar os meus dados</button>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className={cardCls}>
          <h2 className="font-display mb-5 text-3xl">O meu perfil</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1"><label className={labelCls}>Nome</label><input className={inputCls} value={perfil.nome} onChange={e => setPerfil({ ...perfil, nome: e.target.value })} placeholder="O teu nome" /></div>
            <div><label className={labelCls}>Idade</label><input className={inputCls} inputMode="numeric" value={perfil.idade} onChange={e => setPerfil({ ...perfil, idade: e.target.value })} placeholder="51" /></div>
            <div><label className={labelCls}>Sexo</label>
              <select className={inputCls} value={perfil.sexo} onChange={e => setPerfil({ ...perfil, sexo: e.target.value as 'M' | 'F' })}>
                <option value="M">Masculino</option><option value="F">Feminino</option>
              </select></div>
          </div>
          <h3 className="mb-3 mt-7 text-sm font-extrabold uppercase tracking-[0.14em] text-[#4c5d54]">Recordes pessoais (h:mm:ss)</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {(Object.keys(DIST) as DistKey[]).map(k => (
              <div key={k}><label className={labelCls}>{DIST[k].label}</label>
                <input className={inputCls} value={perfil.recordes[k]} placeholder={k === 'maratona' ? '3:29:00' : '0:00:00'}
                  onChange={e => setPerfil({ ...perfil, recordes: { ...perfil.recordes, [k]: e.target.value } })} /></div>
            ))}
          </div>
          <p className="mt-4 text-sm leading-[1.6] text-[#4c5d54]">Usa tempos oficiais de prova. O relógio mede distância a mais e estima tempos melhores do que os oficiais.</p>
        </div>

        <div className={cardCls}>
          <h2 className="font-display mb-5 text-3xl">O que os teus tempos dizem</h2>
          {melhor ? (
            <>
              <p className="text-lg">VDOT estimado: <strong className="text-[#0a7a55]">{melhor.vdot}</strong> <span className="text-[#4c5d54]">(a partir de {DIST[melhor.k].label})</span></p>
              <ul className="mt-4 space-y-2 text-[#14201a]">
                {analise.filter(a => a.seg).map(a => (
                  <li key={a.k} className="flex flex-wrap justify-between gap-2 border-b border-[#eef2ef] pb-2">
                    <span className="font-bold">{DIST[a.k].label} · {fmt(a.seg ?? 0)}</span>
                    <span className="text-[#4c5d54]">VDOT {a.vdot}{a.grade ? ` · classificação por idade ${a.grade}%` : ' · indica a idade para classificação'}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-[1.6] text-[#4c5d54]">VDOT pela fórmula de Jack Daniels, como em <Link className="font-bold text-[#0a7a55] hover:underline" href="/ferramentas">Ferramentas</Link>. Classificação por idade com curva aproximada, como em <Link className="font-bold text-[#0a7a55] hover:underline" href="/ferramentas/idade">Classificação por Idade</Link> — não é a tabela oficial WMA.</p>
            </>
          ) : <p className="leading-[1.65] text-[#4c5d54]">Preenche pelo menos um recorde e vês aqui o teu VDOT e a classificação por idade.</p>}

          <h3 className="mb-3 mt-7 text-sm font-extrabold uppercase tracking-[0.14em] text-[#4c5d54]">Objetivo</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className={labelCls}>Distância</label>
              <select className={inputCls} value={perfil.objetivoDist} onChange={e => setPerfil({ ...perfil, objetivoDist: e.target.value as DistKey })}>
                {(Object.keys(DIST) as DistKey[]).map(k => <option key={k} value={k}>{DIST[k].label}</option>)}
              </select></div>
            <div><label className={labelCls}>Tempo-alvo</label><input className={inputCls} value={perfil.objetivoTempo} placeholder="3:15:00" onChange={e => setPerfil({ ...perfil, objetivoTempo: e.target.value })} /></div>
            <div><label className={labelCls}>Data</label><input className={inputCls} type="date" value={perfil.objetivoData} onChange={e => setPerfil({ ...perfil, objetivoData: e.target.value })} /></div>
          </div>
          {objSeg && objAtual && <p className="mt-3 text-sm text-[#4c5d54]">{objAtual > objSeg ? `Faltam ${fmt(objAtual - objSeg)} para o objetivo.` : 'Objetivo já alcançado face ao teu recorde. Sobe a fasquia!'}</p>}
        </div>
      </div>

      <div className={`${cardCls} mt-5`}>
        <h2 className="font-display mb-5 text-3xl">Histórico de resultados</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div><label className={labelCls}>Data</label><input className={inputCls} type="date" value={novo.data} onChange={e => setNovo({ ...novo, data: e.target.value })} /></div>
          <div className="lg:col-span-2"><label className={labelCls}>Prova</label><input className={inputCls} value={novo.prova} placeholder="Maratona do Porto" onChange={e => setNovo({ ...novo, prova: e.target.value })} /></div>
          <div><label className={labelCls}>Distância</label>
            <select className={inputCls} value={novo.dist} onChange={e => setNovo({ ...novo, dist: e.target.value as DistKey })}>
              {(Object.keys(DIST) as DistKey[]).map(k => <option key={k} value={k}>{DIST[k].label}</option>)}
            </select></div>
          <div><label className={labelCls}>Tempo oficial</label><input className={inputCls} value={novo.tempo} placeholder="3:29:00" onChange={e => setNovo({ ...novo, tempo: e.target.value })} /></div>
        </div>
        <button type="button" onClick={adicionarResultado} className="mt-4 rounded-full bg-[#06110c] px-5 py-2.5 text-sm font-extrabold text-white">Adicionar resultado</button>
        {perfil.resultados.length > 0 ? (
          <ul className="mt-6 divide-y divide-[#eef2ef]">
            {perfil.resultados.map(r => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span><strong>{r.prova}</strong> <span className="text-[#4c5d54]">· {DIST[r.dist].label}{r.data ? ` · ${r.data}` : ''}</span></span>
                <span className="flex items-center gap-3"><strong>{r.tempo}</strong>
                  <button type="button" aria-label="Apagar resultado" className="text-sm font-bold text-[#b91c1c]" onClick={() => setPerfil(p => ({ ...p, resultados: p.resultados.filter(x => x.id !== r.id) }))}>Apagar</button></span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-5 text-[#4c5d54]">Ainda sem resultados. Adiciona a tua última prova.</p>}
        <p className="mt-5 text-sm text-[#4c5d54]">Privacidade: nesta fase não há registo nem servidor — tudo fica guardado só neste browser (localStorage). Se limpares os dados do browser, o perfil apaga-se.</p>
      </div>
    </section>
  )
}
