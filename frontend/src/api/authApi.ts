import { api } from './client'
import type { AuthResponse, LoginRequest, Usuario } from '../types/auth'

export const authApi = {
  login: (dados: LoginRequest) => api.post<AuthResponse>('/auth/login', dados).then((r) => r.data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get<Usuario>('/auth/me').then((r) => r.data),
}
