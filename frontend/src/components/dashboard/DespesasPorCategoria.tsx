import type { DespesaCategoria } from '../../types/dashboard'
import { formatarDinheiro } from '../../utils/formatos'

export function DespesasPorCategoria({ despesas }: { despesas: DespesaCategoria[] }) {
  const maior = despesas[0].valor // a API manda da maior para a menor

  return (
    <section className="bloco">
      <h2>Despesas por categoria</h2>
      <ul className="gastos">
        {despesas.map((d) => (
          <li key={d.id}>
            <span>{d.categoria}</span>
            <span className="tabela__numero">{formatarDinheiro(d.valor)}</span>
            <i style={{ width: `${(d.valor / maior) * 100}%` }} />
          </li>
        ))}
      </ul>
    </section>
  )
}
