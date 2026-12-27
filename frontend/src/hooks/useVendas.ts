import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { vendasApi } from '../api/vendasApi'
import type { FiltroVendas, Venda } from '../types/vendas'

const lista = ['vendas', 'lista']
const chave = (id: number) => ['vendas', 'detalhe', id]

export function useVendas(filtro: FiltroVendas) {
  return useQuery({
    queryKey: [...lista, filtro],
    queryFn: () => vendasApi.listar(filtro),
    placeholderData: keepPreviousData,
  })
}

export function useVenda(id: number) {
  return useQuery({ queryKey: chave(id), queryFn: () => vendasApi.obter(id) })
}

/** Vender e cancelar mudam também o estoque mostrado em produtos e compras. */
function useMudancaVenda<T>(mutationFn: (dados: T) => Promise<Venda>) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (venda) => cliente.setQueryData(chave(venda.id), venda),
    // Também no erro: se outra pessoa vendeu a peça antes, a tela precisa mostrar o que restou
    onSettled: () =>
      Promise.all(
        [lista, ['estoque'], ['produtos'], ['compras']].map((queryKey) => cliente.invalidateQueries({ queryKey })),
      ),
  })
}

export const useRegistrarVenda = () => useMudancaVenda(vendasApi.registrar)

export const useCancelarVenda = (id: number) => useMudancaVenda((motivo: string) => vendasApi.cancelar(id, motivo))
