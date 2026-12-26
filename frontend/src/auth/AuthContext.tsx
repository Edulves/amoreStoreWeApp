import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { authApi } from '../api/authApi'
import { definirAccessToken, registrarAoExpirarSessao, renovarSessao } from '../api/client'
import type { AlterarSenhaRequest, LoginRequest, Usuario } from '../types/auth'

interface AuthContextValor {
  usuario: Usuario | null
  carregando: boolean
  login: (dados: LoginRequest) => Promise<void>
  logout: () => Promise<void>
  alterarSenha: (dados: AlterarSenhaRequest) => Promise<void>
  /** Reflete no app uma mudança feita nos dados do próprio usuário. */
  atualizarUsuario: (dados: Partial<Usuario>) => void
}

const AuthContext = createContext<AuthContextValor | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const consultas = useQueryClient()
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [carregando, setCarregando] = useState(true)

  // Ao abrir o app, tenta restaurar a sessão a partir do cookie de refresh
  useEffect(() => {
    registrarAoExpirarSessao(() => {
      setUsuario(null)
      consultas.clear() // o próximo a entrar não pode ver dados do anterior
    })
    renovarSessao()
      .then((r) => setUsuario(r.usuario))
      .catch(() => setUsuario(null))
      .finally(() => setCarregando(false))
  }, [consultas])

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
      consultas.clear()
    }
  }, [consultas])

  const alterarSenha = useCallback(async (dados: AlterarSenhaRequest) => {
    const r = await authApi.alterarSenha(dados)
    definirAccessToken(r.accessToken) // a sessão anterior foi encerrada pelo back-end
  }, [])

  const atualizarUsuario = useCallback((dados: Partial<Usuario>) => {
    setUsuario((atual) => atual && { ...atual, ...dados })
  }, [])

  const valor = useMemo(
    () => ({ usuario, carregando, login, logout, alterarSenha, atualizarUsuario }),
    [usuario, carregando, login, logout, alterarSenha, atualizarUsuario],
  )
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return ctx
}
