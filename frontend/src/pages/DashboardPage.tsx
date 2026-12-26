import { useAuth } from '../auth/AuthContext'

/** Página inicial provisória. Será substituída pelo dashboard na etapa 8. */
export default function DashboardPage() {
  const { usuario, logout } = useAuth()

  return (
    <div className="app">
      <header className="app__topo">
        <strong>Loja</strong>
        <div className="app__usuario">
          <span>
            {usuario?.nome} · <em>{usuario?.perfil}</em>
          </span>
          <button onClick={logout}>Sair</button>
        </div>
      </header>
      <main className="app__conteudo">
        <h1>Olá, {usuario?.nome.split(' ')[0]}!</h1>
        <p>Login funcionando. Os módulos da loja serão adicionados nas próximas etapas.</p>
      </main>
    </div>
  )
}
