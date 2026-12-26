import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Pagina } from '../components/Pagina'
import { useEmpresa } from '../hooks/useEmpresa'

/** Página inicial provisória. Será substituída pelo dashboard na etapa 8. */
export default function DashboardPage() {
  const { usuario } = useAuth()
  const { data: empresa } = useEmpresa()
  const faltaCadastrarLoja = usuario?.perfil === 'Admin' && empresa?.nome === ''

  return (
    <Pagina titulo="Início" descricao={`Olá, ${usuario?.nome.split(' ')[0]}.`}>
      {faltaCadastrarLoja ? (
        <>
          <p>Comece pelos dados da loja: o nome e a logo aparecem na etiqueta do menu.</p>
          <Link className="botao" to="/empresa">
            Preencher dados da loja
          </Link>
        </>
      ) : (
        <p>O resumo de vendas, estoque e contas do dia aparecerá aqui quando esses módulos estiverem prontos.</p>
      )}
    </Pagina>
  )
}
