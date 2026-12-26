import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { categoriasApi } from '../api/categoriasApi'
import type { DadosCategoria } from '../types/cadastros'

const chave = ['categorias']

export function useCategorias() {
  return useQuery({ queryKey: chave, queryFn: categoriasApi.listar })
}

/** Sem id, cria; com id, altera. */
export function useSalvarCategoria(id?: number) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (dados: DadosCategoria) => (id ? categoriasApi.atualizar(id, dados) : categoriasApi.criar(dados)),
    onSuccess: () => cliente.invalidateQueries({ queryKey: chave }),
  })
}
