import { api } from './client'
import type { AtualizarUsuario, CriarUsuario, UsuarioDetalhe } from '../types/usuario'

export const usuariosApi = {
  listar: () => api.get<UsuarioDetalhe[]>('/usuarios').then((r) => r.data),
  criar: (dados: CriarUsuario) => api.post<UsuarioDetalhe>('/usuarios', dados).then((r) => r.data),
  atualizar: (id: number, dados: AtualizarUsuario) =>
    api.put<UsuarioDetalhe>(`/usuarios/${id}`, dados).then((r) => r.data),
  redefinirSenha: (id: number, novaSenha: string) => api.put(`/usuarios/${id}/senha`, { novaSenha }),
}
