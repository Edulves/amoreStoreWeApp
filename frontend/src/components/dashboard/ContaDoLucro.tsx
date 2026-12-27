import { formatarDinheiro } from '../../utils/formatos'

interface Props {
  faturamento: number
  custo: number
  lucroBruto: number
  despesas: number
  lucroLiquido: number
}

/** Do faturamento ao lucro líquido: cada desconto começa onde a barra anterior termina. */
export function ContaDoLucro({ faturamento, custo, lucroBruto, despesas, lucroLiquido }: Props) {
  const linhas = [
    { nome: 'Faturamento', valor: faturamento, de: 0, ate: faturamento },
    { nome: 'Custo das peças', valor: -custo, de: lucroBruto, ate: faturamento, desconto: true },
    { nome: 'Lucro bruto', valor: lucroBruto, de: 0, ate: lucroBruto },
    { nome: 'Despesas', valor: -despesas, de: lucroLiquido, ate: lucroBruto, desconto: true },
    { nome: 'Lucro líquido', valor: lucroLiquido, de: 0, ate: lucroLiquido, final: true },
  ]
  // Com prejuízo, o zero deixa de ser a borda esquerda
  const minimo = Math.min(0, lucroBruto, lucroLiquido)
  const total = Math.max(faturamento, 0) - minimo || 1
  const posicao = (valor: number) => ((valor - minimo) / total) * 100

  return (
    <table className="conta">
      <caption className="so-leitor">Do faturamento ao lucro líquido</caption>
      <tbody>
        {linhas.map((l) => {
          const [inicio, fim] = [Math.min(l.de, l.ate), Math.max(l.de, l.ate)]
          return (
            <tr key={l.nome} className={l.final ? 'conta__final' : undefined}>
              <th scope="row">{l.nome}</th>
              <td className="conta__barra" aria-hidden="true">
                <div>
                  {minimo < 0 && <i className="conta__zero" style={{ left: `${posicao(0)}%` }} />}
                  {fim > inicio && (
                    <i
                      className={`conta__valor${l.desconto ? ' conta__valor--desconto' : l.valor < 0 ? ' conta__valor--negativo' : ''}`}
                      style={{ left: `${posicao(inicio)}%`, width: `${posicao(fim) - posicao(inicio)}%` }}
                    />
                  )}
                </div>
              </td>
              {/* "|| 0" evita "-R$ 0,00" */}
              <td className="tabela__valor">{formatarDinheiro(l.valor || 0)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
