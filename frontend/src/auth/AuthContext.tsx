import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from '../api/authApi'
import { definirAccessToken, registrarAoExpirarSessao, renovarSessao } from '../api/client'
import type { LoginRequest, Usuario } from '../types/auth'

interface AuthContextValor {
  usuario: Usuario | null
  carregando: boolean
  login: (dados: LoginRequest) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValor | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [carregando, setCarregando] = useState(true)

  // Ao abrir o app, tenta restaurar a sessão a partir do cookie de refresh
  useEffect(() => {
    registrarAoExpirarSessao(() => setUsuario(null))
    renovarSessao()
      .then((r) => setUsuario(r.usuario))
      .catch(() => setUsuario(null))
      .finally(() => setCarregando(false))
  }, [])

  const login = useCallback(async (dados: LoginRequest) => {
    const r = await authApi.login(dados)
    definirAccessToken(r.accessToken)
    setUsuario(r.usuario)
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      definirAccessToken(null)
      setUsuario(null)
    }
  }, [])

  const valor = useMemo(() => ({ usuario, carregando, login, logout }), [usuario, carregando, login, logout])
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return ctx
}
