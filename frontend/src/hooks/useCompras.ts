import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { comprasApi } from '../api/comprasApi'
import type { DadosCompra } from '../types/compras'

const lista = ['compras', 'lista']
const chave = (id: number) => ['compras', 'detalhe', id]

export function useCompras(pagina: number, fornecedorId?: number) {
  return useQuery({
    queryKey: [...lista, pagina, fornecedorId],
    queryFn: () => comprasApi.listar(pagina, fornecedorId),
    placeholderData: keepPreviousData,
  })
}

/** Sem cache entre visitas: o formulário precisa abrir com os dados atuais, e não com os da última vez. */
export function useCompra(id: number) {
  return useQuery({ queryKey: chave(id), queryFn: () => comprasApi.obter(id), gcTime: 0 })
}

/** Sem id, cria; com id, altera. Muda também o estoque mostrado em produtos e o lucro das vendas. */
export function useSalvarCompra(id?: number) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (dados: DadosCompra) => (id ? comprasApi.atualizar(id, dados) : comprasApi.criar(dados)),
    onSuccess: (compra) => {
      cliente.setQueryData(chave(compra.id), compra)
      return Promise.all([
        cliente.invalidateQueries({ queryKey: lista }),
        cliente.invalidateQueries({ queryKey: ['estoque'] }),
        cliente.invalidateQueries({ queryKey: ['produtos'] }),
        cliente.invalidateQueries({ queryKey: ['vendas'] }),
      ])
    },
  })
}
