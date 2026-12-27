import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { mensagemDeErro } from '../api/client'
import logoEscuro from '../assets/logo-fundo-escuro.svg'
import './LoginPage.css'

export default function LoginPage() {
  const { usuario, carregando, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = (location.state as { de?: string } | null)?.de ?? '/'

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  if (!carregando && usuario) return <Navigate to={destino} replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    if (!email.trim() || !senha) {
      setErro('Informe e-mail e senha.')
      return
    }
    setEnviando(true)
    try {
      await login({ email: email.trim(), senha })
      navigate(destino, { replace: true })
    } catch (err) {
      setErro(mensagemDeErro(err, 'Não foi possível entrar.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="login">
      <aside className="login__marca">
        <img src={logoEscuro} alt="Amore Store, inspirada em você" width={434} height={240} />
        <h1>Gestão completa para sua loja de moda</h1>
        <p>Estoque, vendas e financeiro em um só lugar.</p>
      </aside>

      <main className="login__painel">
        <form className="login__form" onSubmit={handleSubmit} noValidate>
          <h2>Entrar</h2>
          <p className="login__sub">Acesse com seu e-mail e senha.</p>

          <div className="campo">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@sualoja.com"
            />
          </div>

          <div className="campo">
            <label htmlFor="senha">Senha</label>
            <div className="login__senha">
              <input
                id="senha"
                type={mostrarSenha ? 'text' : 'password'}
                autoComplete="current-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
              <button type="button" className="botao botao--texto" onClick={() => setMostrarSenha((v) => !v)}>
                {mostrarSenha ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>

          {erro && (
            <p className="aviso aviso--erro" role="alert">
              {erro}
            </p>
          )}

          <button className="botao" type="submit" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </main>
    </div>
  )
}
