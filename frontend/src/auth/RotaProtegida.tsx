import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import type { Perfil } from '../types/auth'

interface Props {
  /** Se informado, só esses perfis acessam a rota. */
  perfis?: Perfil[]
}

export function RotaProtegida({ perfis }: Props) {
  const { usuario, carregando } = useAuth()
  const location = useLocation()

  if (carregando) return <div className="tela-carregando">Carregando…</div>
  if (!usuario) return <Navigate to="/login" replace state={{ de: location.pathname }} />
  if (perfis && !perfis.includes(usuario.perfil)) return <Navigate to="/" replace />

  return <Outlet />
}
