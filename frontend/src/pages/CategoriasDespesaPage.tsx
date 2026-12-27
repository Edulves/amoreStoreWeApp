import { Link } from 'react-router-dom'
import { TelaCategorias } from '../components/categorias/TelaCategorias'

export default function CategoriasDespesaPage() {
  return (
    <TelaCategorias
      tipo="despesa"
      titulo="Categorias de despesas"
      descricao="Os tipos de gasto da loja, como transporte, embalagem e aluguel."
    >
      <p>
        <Link to="/despesas">Voltar às despesas</Link>
      </p>
    </TelaCategorias>
  )
}
