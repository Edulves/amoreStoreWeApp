import { useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ErroConsulta } from '../components/ErroConsulta'
import { Pagina } from '../components/Pagina'
import { DetalhesProduto } from '../components/produtos/DetalhesProduto'
import { FormularioProduto } from '../components/produtos/FormularioProduto'
import { FotosProduto } from '../components/produtos/FotosProduto'
import { useProduto } from '../hooks/useProdutos'
import '../components/Tabela.css'
import './Produtos.css'

export default function ProdutoPage() {
  const { id } = useParams()
  // A chave recomeça o formulário ao passar de "novo" para o produto criado
  return id ? <ProdutoExistente key={id} id={Number(id)} /> : <ProdutoNovo />
}

function ProdutoNovo() {
  return (
    <Pagina titulo="Cadastrar produto" descricao="As fotos entram depois de salvar. O estoque entra pelas compras.">
      <FormularioProduto />
    </Pagina>
  )
}

function ProdutoExistente({ id }: { id: number }) {
  const { usuario } = useAuth()
  const { data: produto, error, refetch } = useProduto(id)
  const aviso = (useLocation().state as { aviso?: string } | null)?.aviso

  if (!produto) {
    return (
      <Pagina titulo="Produto">
        {error ? (
          <ErroConsulta erro={error} mensagem="Não foi possível carregar o produto." tentarDeNovo={refetch} />
        ) : (
          <p>Carregando produto…</p>
        )}
      </Pagina>
    )
  }

  return (
    <Pagina titulo={produto.nome} descricao={`Código ${produto.codigo}`}>
      {aviso && (
        <p className="aviso" role="status">
          {aviso}
        </p>
      )}
      {usuario?.perfil === 'Vendedor' ? (
        <DetalhesProduto produto={produto} />
      ) : (
        <>
          <FotosProduto produto={produto} />
          <FormularioProduto produto={produto} />
        </>
      )}
    </Pagina>
  )
}
