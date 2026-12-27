import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { despesasApi } from '../api/despesasApi'
import type { DadosDespesa, FiltroDespesas } from '../types/despesas'

const lista = ['despesas', 'lista']

export function useDespesas(filtro: FiltroDespesas) {
  return useQuery({
    queryKey: [...lista, filtro],
    queryFn: () => despesasApi.listar(filtro),
    placeholderData: keepPreviousData,
  })
}

/** Sem id, cria; com id, altera. */
export function useSalvarDespesa(id?: number) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (dados: DadosDespesa) => (id ? despesasApi.atualizar(id, dados) : despesasApi.criar(dados)),
    onSuccess: () => cliente.invalidateQueries({ queryKey: lista }),
  })
}

export function useExcluirDespesa(id: number) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: () => despesasApi.excluir(id),
    onSuccess: () => cliente.invalidateQueries({ queryKey: lista }),
  })
}
