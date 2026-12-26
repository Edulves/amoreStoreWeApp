import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fornecedoresApi } from '../api/fornecedoresApi'
import type { DadosFornecedor } from '../types/cadastros'

const chave = ['fornecedores']

export function useFornecedores() {
  return useQuery({ queryKey: chave, queryFn: fornecedoresApi.listar })
}

/** Sem id, cria; com id, altera. */
export function useSalvarFornecedor(id?: number) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (dados: DadosFornecedor) => (id ? fornecedoresApi.atualizar(id, dados) : fornecedoresApi.criar(dados)),
    onSuccess: () => cliente.invalidateQueries({ queryKey: chave }),
  })
}
