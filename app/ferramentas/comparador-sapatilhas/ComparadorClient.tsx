'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { sapatos, linkCompra, type SapatoProduto } from '@/lib/products'
import { trackedLink } from '@/lib/tracking'

type Categoria = 'Todas' | SapatoProduto['categoria']

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} de 5 estrelas`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < rating ? 'text-[#0a7a55]' : 'text-[#71837a]'}>★</span>
      ))}
    </div>
  )
}

function ShoeSelect({ label, value, onChange, options, disabledValue }: {
  label: string
  value: string
  onChange: (v: string) => void
  options: SapatoProduto[]
  disabledValue?: string
}) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-widest text-[#4c5d54] font-bold block mb-2">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full sm:w-64 bg-white border border-[#dde6df] rounded-lg px-3 py-2.5 text-[#14201a] text-sm focus:outline-none focus:border-[#0a7a55] transition-colors cursor-pointer"
      >
        <option value="" className="bg-[#f6f8f5]">— Escolher sapatilha —</option>
        {options.map(s => (
          <option key={s.name} value={s.name} disabled={s.name === disabledValue} className="bg-[#f6f8f5]">
            {s.name} · {s.categoria}
          </option>
        ))}
      </select>
    </div>
  )
}

function ShoeCard({ shoe }: { shoe: SapatoProduto }) {
  return (
    <div className="bg-white border border-[#dde6df] rounded-[20px] p-5 flex flex-col h-full">
      <div className="relative w-full aspect-square rounded-[20px] overflow-hidden bg-white mb-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shoe.img} alt={shoe.name} className="w-full h-full object-contain p-3" />
        <span
          className="absolute top-2 left-2 text-[9px] font-black uppercase tracking-wide px-2 py-1 rounded-full text-black"
          style={{ background: shoe.badgeColor }}
        >
          {shoe.badge}
        </span>
      </div>

      <h3 className="text-[#14201a] font-bold text-base mb-1">{shoe.name}</h3>
      <div className="flex items-center justify-between mb-3">
        <Stars rating={shoe.rating} />
        <span className="text-[10px] uppercase tracking-widest text-[#4c5d54] font-bold">{shoe.categoria}</span>
      </div>

      <div className="text-2xl font-black font-mono text-[#0a7a55] mb-3">{shoe.preco}</div>

      <p className="text-[#4c5d54] text-xs leading-relaxed mb-4">{shoe.desc}</p>

      <div className="space-y-3 mb-4 flex-1">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#0a7a55] font-bold mb-1.5">Prós</p>
          <ul className="space-y-1">
            {shoe.pros.map(p => (
              <li key={p} className="text-[#4c5d54] text-xs flex gap-1.5">
                <span className="text-[#0a7a55]">+</span>{p}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#4c5d54] font-bold mb-1.5">Contras</p>
          <ul className="space-y-1">
            {shoe.contras.map(c => (
              <li key={c} className="text-[#4c5d54] text-xs flex gap-1.5">
                <span className="text-red-400/70">−</span>{c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <a
        href={trackedLink(shoe.name, linkCompra(shoe).url)}
        target="_blank"
        rel={linkCompra(shoe).rel}
        className="mt-auto block text-center px-4 py-2.5 bg-brand-green text-black font-black text-xs uppercase tracking-wide rounded-lg hover:bg-[#e2f7ee] transition-all"
      >
        Ver na {linkCompra(shoe).loja}
      </a>
    </div>
  )
}

export function ComparadorClient() {
  const [categoria, setCategoria] = useState<Categoria>('Todas')
  const [slot1, setSlot1] = useState('HOKA Clifton 9')
  const [slot2, setSlot2] = useState('ASICS Novablast 5')
  const [slot3, setSlot3] = useState('')

  const filtered = useMemo(
    () => categoria === 'Todas' ? sapatos : sapatos.filter(s => s.categoria === categoria),
    [categoria]
  )

  const selected = [slot1, slot2, slot3]
    .map(name => sapatos.find(s => s.name === name))
    .filter((s): s is SapatoProduto => Boolean(s))

  const categorias: Categoria[] = ['Todas', 'Estrada', 'Trail', 'Competição']

  return (
    <section className="bg-[#f6f8f5] min-h-screen bg-[#f6f8f5] text-[#14201a] pt-24 pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-10">
          <Link href="/ferramentas" className="text-[11px] uppercase tracking-[0.25em] text-[#0a7a55] font-bold mb-3 inline-block hover:text-[#0a7a55] transition-colors">
            ← Ferramentas
          </Link>
          <h1 className="text-4xl sm:text-5xl font-display font-black text-[#14201a] tracking-tight mb-4" style={{ fontStyle: 'italic' }}>
            COMPARADOR DE SAPATILHAS
          </h1>
          <p className="text-[#4c5d54] text-base max-w-xl">
            Compara até 3 sapatilhas de corrida lado a lado — preço, prós, contras e para que tipo de corredor é cada uma.
          </p>
        </div>

        {/* Filtro de categoria */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categorias.map(c => (
            <button
              key={c}
              onClick={() => setCategoria(c)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                categoria === c
                  ? 'bg-brand-green text-black'
                  : 'bg-white text-[#4c5d54] hover:text-[#0a7a55] border border-[#dde6df]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Seletores */}
        <div className="bg-white border border-[#dde6df] rounded-[20px] p-6 mb-8">
          <div className="flex flex-wrap gap-5">
            <ShoeSelect label="Sapatilha 1" value={slot1} onChange={setSlot1} options={filtered} disabledValue={slot2} />
            <ShoeSelect label="Sapatilha 2" value={slot2} onChange={setSlot2} options={filtered} disabledValue={slot1} />
            <ShoeSelect label="Sapatilha 3 (opcional)" value={slot3} onChange={setSlot3} options={filtered} disabledValue={slot1} />
          </div>
        </div>

        {/* Comparação */}
        {selected.length === 0 ? (
          <p className="text-[#4c5d54] text-sm">Escolhe pelo menos uma sapatilha acima para comparar.</p>
        ) : (
          <div className={`grid grid-cols-1 sm:grid-cols-2 gap-5 ${selected.length === 3 ? 'lg:grid-cols-3' : ''}`}>
            {selected.map(shoe => <ShoeCard key={shoe.name} shoe={shoe} />)}
          </div>
        )}

        {/* Info */}
        <div className="mt-10 bg-white border border-[#dde6df] rounded-[20px] p-5">
          <h3 className="text-sm font-bold text-[#14201a] mb-2">Como escolher a sapatilha certa</h3>
          <p className="text-[#4c5d54] text-xs leading-relaxed">
            Sapatilhas de <strong className="text-[#4c5d54]">Estrada</strong> priorizam amortecimento e durabilidade para o treino diário. As de <strong className="text-[#4c5d54]">Trail</strong> têm grip agressivo e proteção para terreno técnico. As de <strong className="text-[#4c5d54]">Competição</strong> usam placas de carbono e espumas leves para maximizar velocidade em prova — mas têm durabilidade reduzida e não são pensadas para o treino de todos os dias.
          </p>
        </div>

        <p className="text-[11px] text-[#71837a] mt-6">
          Os links "Ver na i-Run" são de afiliado: podemos receber uma comissão em compras feitas através deles, sem custo adicional para ti. Os preços são indicativos: confirma sempre na loja.
        </p>

      </div>
    </section>
  )
}
