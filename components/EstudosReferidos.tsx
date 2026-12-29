import { ESTUDOS, type EstudoId } from '@/lib/estudos'

/** Lista de estudos que sustentam uma página, com ligação ao original pelo DOI. */
export default function EstudosReferidos({ ids, nota }: { ids: EstudoId[]; nota?: string }) {
  return (
    <div className="p-6 rounded-[20px] border border-[#dde6df] bg-white">
      <h3 className="text-[#0a7a55] text-xs font-mono font-bold tracking-widest uppercase mb-3">
        Referências científicas
      </h3>
      {nota && <p className="text-sm text-[#4c5d54] leading-relaxed mb-4">{nota}</p>}
      <ol className="space-y-2 list-decimal pl-5">
        {ids.map((id) => {
          const e = ESTUDOS[id]
          return (
            <li key={id} className="text-xs text-[#4c5d54] leading-relaxed break-words">
              {e.citacao} <em>{e.revista}</em>{' '}
              <a
                href={`https://doi.org/${e.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0a7a55] underline underline-offset-2"
              >
                doi.org/{e.doi}
              </a>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
