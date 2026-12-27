import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Campo, CampoSelecao } from '../components/Campo'
import { ErroConsulta } from '../components/ErroConsulta'
import { Pagina } from '../components/Pagina'
import { Paginacao } from '../components/Paginacao'
import { useVendas } from '../hooks/useVendas'
import type { FiltroVendas, SituacaoVenda } from '../types/vendas'
import { formatarData, formatarDinheiro, hoje } from '../utils/formatos'
import '../components/Tabela.css'
import './Vendas.css'

export default function VendasPage() {
  const { usuario } = useAuth()
  const gerencia = usuario?.perfil !== 'Vendedor'
  const [filtro, setFiltro] = useState<FiltroVendas>({ pagina: 1 })
  const { data, isPending, error, refetch } = useVendas(filtro)
  const filtrar = (mudanca: Partial<FiltroVendas>) => setFiltro((f) => ({ ...f, ...mudanca, pagina: 1 }))
  const filtrando = !!(filtro.de || filtro.ate || filtro.situacao)

  return (
    <Pagina
      titulo="Vendas"
      descricao="Vendas já combinadas com o cliente. Registrar uma venda dá baixa no estoque."
      acao={
        <Link className="botao" to="/vendas/nova">
          Registrar venda
        </Link>
      }
    >
      <div className="filtros filtros--vendas">
        <Campo
          rotulo="De"
          type="date"
          max={filtro.ate ?? hoje()}
          value={filtro.de ?? ''}
          onChange={(e) => filtrar({ de: e.target.value || undefined })}
        />
        <Campo
          rotulo="Até"
          type="date"
          min={filtro.de}
          max={hoje()}
          value={filtro.ate ?? ''}
          onChange={(e) => filtrar({ ate: e.target.value || undefined })}
        />
        <CampoSelecao
          rotulo="Situação"
          value={filtro.situacao ?? ''}
          onChange={(e) => filtrar({ situacao: (e.target.value || undefined) as SituacaoVenda | undefined })}
        >
          <option value="">Todas</option>
          <option value="Concluida">Concluídas</option>
          <option value="Cancelada">Canceladas</option>
        </CampoSelecao>
      </div>

      {isPending && <p>Carregando vendas…</p>}
      {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar as vendas." tentarDeNovo={refetch} />}
      {data?.total === 0 && (
        <p role="status">{filtrando ? 'Nenhuma venda encontrada.' : 'Nenhuma venda registrada ainda.'}</p>
      )}

      {data && data.total > 0 && (
        <>
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Venda</th>
                <th scope="col" className="tabela__valor tabela__opcional">
                  Peças
                </th>
                {gerencia && (
                  <th scope="col" className="tabela__valor">
                    Lucro
                  </th>
                )}
                <th scope="col" className="tabela__valor">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {data.itens.map((v) => (
                <tr key={v.id} className={v.situacao === 'Cancelada' ? 'tabela__desativado' : undefined}>
                  <td>
                    <Link className="tabela__nome" to={`/vendas/${v.id}`}>
                      Venda {v.id}, {formatarData(v.data)}
                    </Link>
                    <span className="tabela__detalhe">
                      {v.cliente ?? 'Cliente não informado'}, por {v.registradaPor}
                    </span>
                    {v.situacao === 'Cancelada' && <span className="tabela__situacao">Cancelada</span>}
                  </td>
                  <td className="tabela__valor tabela__opcional">{v.pecas}</td>
                  {gerencia && <td className="tabela__valor">{v.lucro !== null && formatarDinheiro(v.lucro)}</td>}
                  <td className="tabela__valor">{formatarDinheiro(v.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Paginacao
            dados={data}
            nomes={['venda', 'vendas']}
            aoMudar={(pagina) => setFiltro((f) => ({ ...f, pagina }))}
          />
        </>
      )}
    </Pagina>
  )
}
