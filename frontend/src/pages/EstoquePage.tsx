import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Campo, CampoSelecao } from '../components/Campo'
import { ErroConsulta } from '../components/ErroConsulta'
import { FormularioAjuste } from '../components/estoque/FormularioAjuste'
import { HistoricoEstoque } from '../components/estoque/HistoricoEstoque'
import { Pagina } from '../components/Pagina'
import { Paginacao } from '../components/Paginacao'
import { Painel } from '../components/Painel'
import { useEstoque } from '../hooks/useEstoque'
import { useValorAdiado } from '../hooks/useValorAdiado'
import type { Peca } from '../types/estoque'
import type { FiltroEstoque } from '../types/produtos'
import '../components/Tabela.css'

export default function EstoquePage() {
  const { usuario } = useAuth()
  const gerencia = usuario?.perfil !== 'Vendedor'
  const [busca, setBusca] = useState('')
  const [estoque, setEstoque] = useState<FiltroEstoque>('Todos')
  const [pagina, setPagina] = useState(1)
  const buscaAdiada = useValorAdiado(busca.trim())
  const { data, isPending, error, refetch } = useEstoque({ busca: buscaAdiada, estoque, pagina })
  const [aberta, setAberta] = useState<Peca | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  function concluir(p: Peca) {
    setAberta(null)
    setAviso(`Ajuste registrado. ${p.produto}, ${p.tamanho} / ${p.cor}: ${p.estoque} em estoque.`)
  }

  return (
    <Pagina titulo="Estoque" descricao="Quantas peças há de cada tamanho e cor. As entradas são feitas em Compras.">
      {aviso && (
        <p className="aviso" role="status">
          {aviso}
        </p>
      )}

      <div className="filtros">
        <Campo
          rotulo="Pesquisar por produto, tamanho, cor ou SKU"
          type="search"
          maxLength={120}
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value)
            setPagina(1)
          }}
        />
        <CampoSelecao
          rotulo="Mostrar"
          value={estoque}
          onChange={(e) => {
            setEstoque(e.target.value as FiltroEstoque)
            setPagina(1)
          }}
        >
          <option value="Todos">Todas as peças</option>
          <option value="ComEstoque">Com estoque</option>
          <option value="SemEstoque">Sem estoque</option>
        </CampoSelecao>
      </div>

      {isPending && <p>Carregando estoque…</p>}
      {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar o estoque." tentarDeNovo={refetch} />}
      {data?.total === 0 && (
        <p role="status">
          {buscaAdiada || estoque !== 'Todos' ? 'Nenhuma peça encontrada.' : 'Nenhum produto cadastrado ainda.'}
        </p>
      )}

      {data && data.total > 0 && (
        <>
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Peça</th>
                <th scope="col">Tamanho / cor</th>
                <th scope="col" className="tabela__valor">
                  Estoque
                </th>
                {gerencia && (
                  <th scope="col">
                    <span className="so-leitor">Ações</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {data.itens.map((p) => (
                <tr key={p.variacaoId} className={p.ativo ? undefined : 'tabela__desativado'}>
                  <td>
                    <Link className="tabela__nome" to={`/produtos/${p.produtoId}`}>
                      {p.produto}
                    </Link>
                    <span className="tabela__detalhe">{p.sku}</span>
                    {!p.ativo && <span className="tabela__situacao">Desativada</span>}
                  </td>
                  <td>
                    {p.tamanho} / {p.cor}
                  </td>
                  <td className="tabela__valor">{p.estoque}</td>
                  {gerencia && (
                    <td>
                      <button
                        type="button"
                        className="botao botao--texto"
                        aria-label={`Ajustar ${p.produto} ${p.tamanho} / ${p.cor}`}
                        onClick={() => {
                          setAviso(null)
                          setAberta(p)
                        }}
                      >
                        Ajustar
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <Paginacao dados={data} nomes={['peça', 'peças']} aoMudar={setPagina} />
        </>
      )}

      {aberta && (
        <Painel titulo={`${aberta.produto}, ${aberta.tamanho} / ${aberta.cor}`} aoFechar={() => setAberta(null)}>
          <FormularioAjuste peca={aberta} aoSalvar={concluir} />
          <HistoricoEstoque variacaoId={aberta.variacaoId} />
        </Painel>
      )}
    </Pagina>
  )
}
