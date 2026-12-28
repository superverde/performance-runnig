import type { Metadata } from 'next'
import { PerfilClient } from './PerfilClient'

const SITE_URL = 'https://www.performancerunning.pt'
export const metadata: Metadata = {
  title: 'A Minha Área de Corredor',
  description: 'Perfil pessoal gratuito: recordes, histórico de resultados, VDOT, classificação por idade e objetivos. Sem registo — os dados ficam guardados no teu browser.',
  alternates: { canonical: `${SITE_URL}/perfil` },
  openGraph: { title: 'A Minha Área de Corredor', description: 'Recordes, VDOT, classificação por idade e objetivos, sem registo.', url: `${SITE_URL}/perfil`, images: ['/og.png'] },
}

export default function PerfilPage() {
  return (
    <div className="min-h-screen bg-[#f6f8f5] text-[#14201a]">
      <section className="bg-[#06110c] pt-32 pb-14">
        <div className="mx-auto max-w-[1180px] px-5">
          <p className="mb-3 text-[0.78rem] font-extrabold uppercase tracking-[0.18em] text-[#2ee6a8]">Sem registo · dados no teu browser</p>
          <h1 className="font-display leading-none text-white" style={{ fontSize: 'clamp(2.4rem, 6vw, 4.2rem)' }}>A minha área de corredor</h1>
          <p className="mt-4 max-w-[640px] text-lg leading-[1.65] text-white/75">Recordes, histórico de resultados, VDOT, classificação por idade e objetivos — guardados apenas neste browser, sem conta nem base de dados.</p>
        </div>
      </section>
      <PerfilClient />
    </div>
  )
}
