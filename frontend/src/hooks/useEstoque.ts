import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { estoqueApi } from '../api/estoqueApi'
import type { FiltroPecas } from '../types/estoque'

const chave = ['estoque']

export function useEstoque(filtro: FiltroPecas, ativa = true) {
  return useQuery({
    queryKey: [...chave, 'lista', filtro],
    queryFn: () => estoqueApi.listar(filtro),
    placeholderData: keepPreviousData,
    enabled: ativa,
  })
}

export function useSaldosCompra(variacaoId: number) {
  return useQuery({ queryKey: [...chave, 'saldos', variacaoId], queryFn: () => estoqueApi.saldos(variacaoId) })
}

export function useMovimentacoes(variacaoId: number, pagina: number) {
  return useQuery({
    queryKey: [...chave, 'movimentacoes', variacaoId, pagina],
    queryFn: () => estoqueApi.movimentacoes(variacaoId, pagina),
    placeholderData: keepPreviousData,
  })
}

export function useAjustarEstoque() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: estoqueApi.ajustar,
    onSuccess: () =>
      Promise.all([chave, ['produtos'], ['compras']].map((queryKey) => cliente.invalidateQueries({ queryKey }))),
  })
}
