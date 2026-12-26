import { api } from './client'
import type { AlterarSenhaRequest, AuthResponse, LoginRequest, Usuario } from '../types/auth'

export const authApi = {
  login: (dados: LoginRequest) => api.post<AuthResponse>('/auth/login', dados).then((r) => r.data),
  logout: () => api.post('/auth/logout'),
  alterarSenha: (dados: AlterarSenhaRequest) =>
    api.put<AuthResponse>('/auth/senha', dados).then((r) => r.data),
  me: () => api.get<Usuario>('/auth/me').then((r) => r.data),
}
