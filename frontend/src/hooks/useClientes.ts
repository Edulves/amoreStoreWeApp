import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { clientesApi } from '../api/clientesApi'
import type { DadosCliente } from '../types/cadastros'

const chave = ['clientes']

/** Mantém a lista anterior na tela enquanto a próxima página ou pesquisa carrega. */
export function useClientes(busca: string, pagina: number) {
  return useQuery({
    queryKey: [...chave, busca, pagina],
    queryFn: () => clientesApi.listar(busca, pagina),
    placeholderData: keepPreviousData,
  })
}

/** Sem id, cria; com id, altera. */
export function useSalvarCliente(id?: number) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (dados: DadosCliente) => (id ? clientesApi.atualizar(id, dados) : clientesApi.criar(dados)),
    onSuccess: () => cliente.invalidateQueries({ queryKey: chave }),
  })
}
