import { useState } from 'react'
import type { Periodo } from '../../types/dashboard'
import { hoje } from '../../utils/formatos'
import { erroDoPeriodo, periodosProntos, type PeriodoPronto } from '../../utils/periodos'
import { Campo } from '../Campo'

interface Props {
  /** Nulo quando as datas foram escolhidas à mão. */
  pronto: PeriodoPronto | null
  periodo: Periodo
  aoEscolherPronto: (id: PeriodoPronto) => void
  aoEscolherDatas: (periodo: Periodo) => void
}

export function SeletorPeriodo({ pronto, periodo, aoEscolherPronto, aoEscolherDatas }: Props) {
  return (
    <div className="periodo">
      <div className="periodo__opcoes" role="group" aria-label="Período">
        {periodosProntos.map((p) => (
          <button key={p.id} type="button" aria-pressed={pronto === p.id} onClick={() => aoEscolherPronto(p.id)}>
            {p.nome}
          </button>
        ))}
        <button type="button" aria-pressed={pronto === null} onClick={() => aoEscolherDatas(periodo)}>
          Outro período
        </button>
      </div>
      {pronto === null && <DatasPeriodo inicial={periodo} aoEscolher={aoEscolherDatas} />}
    </div>
  )
}

/** Guarda o que está sendo digitado e só consulta quando as duas datas formam um período válido. */
function DatasPeriodo({ inicial, aoEscolher }: { inicial: Periodo; aoEscolher: (periodo: Periodo) => void }) {
  const [datas, setDatas] = useState(inicial)
  const erro = erroDoPeriodo(datas)

  function mudar(mudanca: Partial<Periodo>) {
    const novas = { ...datas, ...mudanca }
    setDatas(novas)
    if (!erroDoPeriodo(novas)) aoEscolher(novas)
  }

  return (
    <>
      <div className="periodo__datas">
        <Campo rotulo="De" type="date" max={hoje()} value={datas.de} onChange={(e) => mudar({ de: e.target.value })} />
        <Campo rotulo="Até" type="date" max={hoje()} value={datas.ate} onChange={(e) => mudar({ ate: e.target.value })} />
      </div>
      {erro && (
        <p className="campo__erro" role="status">
          {erro}
        </p>
      )}
    </>
  )
}
