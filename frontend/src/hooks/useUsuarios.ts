import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usuariosApi } from '../api/usuariosApi'
import type { AtualizarUsuario, CriarUsuario } from '../types/usuario'

const chave = ['usuarios']

export function useUsuarios() {
  return useQuery({ queryKey: chave, queryFn: usuariosApi.listar })
}

export function useCriarUsuario() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (dados: CriarUsuario) => usuariosApi.criar(dados),
    onSuccess: () => cliente.invalidateQueries({ queryKey: chave }),
  })
}

export function useAtualizarUsuario(id: number) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (dados: AtualizarUsuario) => usuariosApi.atualizar(id, dados),
    onSuccess: () => cliente.invalidateQueries({ queryKey: chave }),
  })
}

export function useRedefinirSenha(id: number) {
  return useMutation({ mutationFn: (novaSenha: string) => usuariosApi.redefinirSenha(id, novaSenha) })
}
