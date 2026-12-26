import type { Perfil } from './auth'

export interface UsuarioDetalhe {
  id: number
  nome: string
  email: string
  perfil: Perfil
  ativo: boolean
  criadoEm: string
  ultimoLoginEm: string | null
}

export interface CriarUsuario {
  nome: string
  email: string
  senha: string
  perfil: Perfil
}

export interface AtualizarUsuario {
  nome: string
  email: string
  perfil: Perfil
  ativo: boolean
}
