import { useState } from 'react'
import { useMovimentacoes } from '../../hooks/useEstoque'
import type { TipoMovimentacao } from '../../types/estoque'
import { formatarDataHora } from '../../utils/formatos'
import { ErroConsulta } from '../ErroConsulta'
import { Paginacao } from '../Paginacao'

const nomes: Record<TipoMovimentacao, string> = {
  Compra: 'Compra',
  CorrecaoCompra: 'Correção de compra',
  Perda: 'Perda',
  Defeito: 'Defeito',
  Contagem: 'Contagem',
  Venda: 'Venda',
  Devolucao: 'Venda cancelada',
}

/** Tudo o que entrou e saiu da peça, do mais recente para o mais antigo. */
export function HistoricoEstoque({ variacaoId }: { variacaoId: number }) {
  const [pagina, setPagina] = useState(1)
  const { data, error, refetch } = useMovimentacoes(variacaoId, pagina)

  return (
    <section className="painel__secao">
      <h3>Histórico</h3>
      {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar o histórico." tentarDeNovo={refetch} />}
      {data?.total === 0 && <p>Nenhuma movimentação ainda.</p>}
      {data && data.total > 0 && (
        <>
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Movimentação</th>
                <th scope="col" className="tabela__valor">
                  Peças
                </th>
              </tr>
            </thead>
            <tbody>
              {data.itens.map((m) => (
                <tr key={m.id}>
                  <td>
                    <span className="tabela__nome">
                      {nomes[m.tipo]}
                      {m.vendaId && ` ${m.vendaId}`}
                      {m.compraId && ` (compra ${m.compraId})`}
                    </span>
                    {m.motivo && <span className="tabela__detalhe">{m.motivo}</span>}
                    <span className="tabela__detalhe">
                      {formatarDataHora(m.criadoEm)}, por {m.usuario}
                    </span>
                  </td>
                  <td className="tabela__valor">{m.quantidade > 0 ? `+${m.quantidade}` : `−${-m.quantidade}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Paginacao dados={data} nomes={['movimentação', 'movimentações']} aoMudar={setPagina} />
        </>
      )}
    </section>
  )
}
