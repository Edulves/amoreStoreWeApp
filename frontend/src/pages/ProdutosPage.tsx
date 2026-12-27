import { useState } from 'react'
import { Link } from 'react-router-dom'
import { urlMiniatura } from '../api/produtosApi'
import { useAuth } from '../auth/AuthContext'
import { Campo, CampoSelecao } from '../components/Campo'
import { ErroConsulta } from '../components/ErroConsulta'
import { Pagina } from '../components/Pagina'
import { Paginacao } from '../components/Paginacao'
import { useCategorias } from '../hooks/useCategorias'
import { useProdutos } from '../hooks/useProdutos'
import { useValorAdiado } from '../hooks/useValorAdiado'
import type { FiltroEstoque } from '../types/produtos'
import { formatarDinheiro } from '../utils/formatos'
import '../components/Tabela.css'
import './Produtos.css'

export default function ProdutosPage() {
  const { usuario } = useAuth()
  const [busca, setBusca] = useState('')
  const [categoriaId, setCategoriaId] = useState<number>()
  const [estoque, setEstoque] = useState<FiltroEstoque>('Todos')
  const [pagina, setPagina] = useState(1)
  const buscaAdiada = useValorAdiado(busca.trim())
  const { data: categorias } = useCategorias()
  const { data, isPending, error, refetch } = useProdutos({ busca: buscaAdiada, categoriaId, estoque, pagina })
  const filtrando = buscaAdiada !== '' || categoriaId !== undefined || estoque !== 'Todos'

  /** Todo filtro novo volta para a primeira página. */
  function filtrar(mudar: () => void) {
    mudar()
    setPagina(1)
  }

  return (
    <Pagina
      titulo="Produtos"
      descricao="As peças da loja, com preço, tamanhos, cores e fotos."
      acao={
        usuario?.perfil !== 'Vendedor' && (
          <Link className="botao" to="/produtos/novo">
            Cadastrar produto
          </Link>
        )
      }
    >
      <div className="filtros">
        <Campo
          rotulo="Pesquisar por nome, código ou SKU"
          type="search"
          maxLength={120}
          value={busca}
          onChange={(e) => filtrar(() => setBusca(e.target.value))}
        />
        <CampoSelecao
          rotulo="Categoria"
          value={categoriaId ?? ''}
          onChange={(e) => filtrar(() => setCategoriaId(e.target.value ? Number(e.target.value) : undefined))}
        >
          <option value="">Todas</option>
          {categorias?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </CampoSelecao>
        <CampoSelecao
          rotulo="Estoque"
          value={estoque}
          onChange={(e) => filtrar(() => setEstoque(e.target.value as FiltroEstoque))}
        >
          <option value="Todos">Todos</option>
          <option value="ComEstoque">Com estoque</option>
          <option value="SemEstoque">Sem estoque</option>
        </CampoSelecao>
      </div>

      {isPending && <p>Carregando produtos…</p>}
      {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar os produtos." tentarDeNovo={refetch} />}
      {data?.total === 0 && (
        <p role="status">{filtrando ? 'Nenhum produto encontrado.' : 'Nenhum produto cadastrado ainda.'}</p>
      )}

      {data && data.total > 0 && (
        <>
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Produto</th>
                <th scope="col" className="tabela__opcional">
                  Categoria
                </th>
                <th scope="col" className="tabela__valor">
                  Preço
                </th>
                <th scope="col" className="tabela__valor">
                  Estoque
                </th>
              </tr>
            </thead>
            <tbody>
              {data.itens.map((p) => (
                <tr key={p.id} className={p.ativo ? undefined : 'tabela__desativado'}>
                  <td>
                    <div className="produto-linha">
                      {p.capaId ? (
                        <img src={urlMiniatura(p.capaId)} alt="" loading="lazy" />
                      ) : (
                        <span className="produto-linha__sem-foto">Sem foto</span>
                      )}
                      <div>
                        <Link className="tabela__nome" to={`/produtos/${p.id}`}>
                          {p.nome}
                        </Link>
                        <span className="tabela__detalhe">{p.codigo}</span>
                        {!p.ativo && <span className="tabela__situacao">Desativado</span>}
                        {p.ativo && !p.exibirNoCatalogo && <span className="tabela__detalhe">Fora do catálogo</span>}
                      </div>
                    </div>
                  </td>
                  <td className="tabela__opcional">{p.categoria}</td>
                  <td className="tabela__valor">{formatarDinheiro(p.precoVenda)}</td>
                  <td className="tabela__valor">{p.estoque}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Paginacao dados={data} nomes={['produto', 'produtos']} aoMudar={setPagina} />
        </>
      )}
    </Pagina>
  )
}
