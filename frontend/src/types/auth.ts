export type Perfil = 'Admin' | 'Gerente' | 'Vendedor'

export interface Usuario {
  id: number
  nome: string
  email: string
  perfil: Perfil
}

export interface AuthResponse {
  accessToken: string
  expiraEm: string
  usuario: Usuario
}

export interface LoginRequest {
  email: string
  senha: string
}

export interface AlterarSenhaRequest {
  senhaAtual: string
  novaSenha: string
}
