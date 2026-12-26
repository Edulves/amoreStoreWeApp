import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { empresaApi } from '../api/empresaApi'
import type { Empresa } from '../types/empresa'

const chave = ['empresa']

export function useEmpresa() {
  return useQuery({ queryKey: chave, queryFn: empresaApi.obter, staleTime: 5 * 60 * 1000 })
}

/** As três operações devolvem a empresa atualizada, que já vai para o cache (e para o menu). */
function useMudancaEmpresa<T>(mutationFn: (dados: T) => Promise<Empresa>) {
  const cliente = useQueryClient()
  return useMutation({ mutationFn, onSuccess: (empresa) => cliente.setQueryData(chave, empresa) })
}

export const useAtualizarEmpresa = () => useMudancaEmpresa(empresaApi.atualizar)
export const useEnviarLogo = () => useMudancaEmpresa(empresaApi.enviarLogo)
export const useRemoverLogo = () => useMudancaEmpresa<void>(empresaApi.removerLogo)
