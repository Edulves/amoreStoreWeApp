import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CampoSelecao } from '../components/Campo'
import { ErroConsulta } from '../components/ErroConsulta'
import { Pagina } from '../components/Pagina'
import { Paginacao } from '../components/Paginacao'
import { useCompras } from '../hooks/useCompras'
import { useFornecedores } from '../hooks/useFornecedores'
import { formatarData, formatarDinheiro } from '../utils/formatos'
import '../components/Tabela.css'

export default function ComprasPage() {
  const [pagina, setPagina] = useState(1)
  const [fornecedorId, setFornecedorId] = useState<number>()
  const { data: fornecedores } = useFornecedores()
  const { data, isPending, error, refetch } = useCompras(pagina, fornecedorId)

  return (
    <Pagina
      titulo="Compras"
      descricao="Cada reposição de peças, com o custo pago. Registrar uma compra dá entrada no estoque."
      acao={
        <Link className="botao" to="/compras/nova">
          Registrar compra
        </Link>
      }
    >
      <div className="filtro">
        <CampoSelecao
          rotulo="Fornecedor"
          value={fornecedorId ?? ''}
          onChange={(e) => {
            setFornecedorId(e.target.value ? Number(e.target.value) : undefined)
            setPagina(1)
          }}
        >
          <option value="">Todos</option>
          {fornecedores?.map((f) => (
            <option key={f.id} value={f.id}>
              {f.nome}
            </option>
          ))}
        </CampoSelecao>
      </div>

      {isPending && <p>Carregando compras…</p>}
      {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar as compras." tentarDeNovo={refetch} />}
      {data?.total === 0 && (
        <p role="status">{fornecedorId ? 'Nenhuma compra deste fornecedor.' : 'Nenhuma compra registrada ainda.'}</p>
      )}

      {data && data.total > 0 && (
        <>
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Compra</th>
                <th scope="col" className="tabela__valor">
                  Peças
                </th>
                <th scope="col" className="tabela__valor tabela__opcional">
                  Em estoque
                </th>
                <th scope="col" className="tabela__valor">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {data.itens.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link className="tabela__nome" to={`/compras/${c.id}`}>
                      Compra {c.id}, {formatarData(c.data)}
                    </Link>
                    <span className="tabela__detalhe">{c.fornecedor ?? 'Sem fornecedor'}</span>
                  </td>
                  <td className="tabela__valor">{c.pecas}</td>
                  <td className="tabela__valor tabela__opcional">{c.restantes}</td>
                  <td className="tabela__valor">{formatarDinheiro(c.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Paginacao dados={data} nomes={['compra', 'compras']} aoMudar={setPagina} />
        </>
      )}
    </Pagina>
  )
}
