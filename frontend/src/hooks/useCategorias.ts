import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { categoriasApi } from '../api/categoriasApi'
import type { DadosCategoria, TipoCategoria } from '../types/cadastros'

const chaves: Record<TipoCategoria, string[]> = { produto: ['categorias'], despesa: ['despesas', 'categorias'] }

export function useCategorias(tipo: TipoCategoria = 'produto') {
  return useQuery({ queryKey: chaves[tipo], queryFn: () => categoriasApi.listar(tipo) })
}

/** Sem id, cria; com id, altera. */
export function useSalvarCategoria(tipo: TipoCategoria, id?: number) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (dados: DadosCategoria) =>
      id ? categoriasApi.atualizar(tipo, id, dados) : categoriasApi.criar(tipo, dados),
    // A lista de despesas mostra o nome da categoria, por isso é atualizada junto
    onSuccess: () => cliente.invalidateQueries({ queryKey: [chaves[tipo][0]] }),
  })
}
