import { useLocation, useParams } from 'react-router-dom'
import { FormularioCompra } from '../components/compras/FormularioCompra'
import { ErroConsulta } from '../components/ErroConsulta'
import { Pagina } from '../components/Pagina'
import { useCompra } from '../hooks/useCompras'
import { formatarDataHora } from '../utils/formatos'
import '../components/Tabela.css'

export default function CompraPage() {
  const { id } = useParams()
  return id ? <CompraExistente key={id} id={Number(id)} /> : <CompraNova />
}

function CompraNova() {
  return (
    <Pagina
      titulo="Registrar compra"
      descricao="Para lançar o estoque que a loja já tinha, deixe o fornecedor em branco."
    >
      <FormularioCompra />
    </Pagina>
  )
}

function CompraExistente({ id }: { id: number }) {
  const { data: compra, error, refetch } = useCompra(id)
  const aviso = (useLocation().state as { aviso?: string } | null)?.aviso

  return (
    <Pagina
      titulo={`Compra ${id || ''}`}
      descricao={compra && `Registrada por ${compra.registradaPor} em ${formatarDataHora(compra.criadoEm)}.`}
    >
      {aviso && (
        <p className="aviso" role="status">
          {aviso}
        </p>
      )}
      {compra ? (
        <FormularioCompra compra={compra} />
      ) : error ? (
        <ErroConsulta erro={error} mensagem="Não foi possível carregar a compra." tentarDeNovo={refetch} />
      ) : (
        <p>Carregando compra…</p>
      )}
    </Pagina>
  )
}
