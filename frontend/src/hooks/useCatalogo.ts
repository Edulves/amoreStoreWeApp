import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { catalogoApi, type FiltroCatalogo } from '../api/catalogoApi'

const cincoMinutos = 5 * 60 * 1000

export function useCatalogoLoja() {
  return useQuery({ queryKey: ['catalogo', 'loja'], queryFn: catalogoApi.loja, staleTime: cincoMinutos })
}

export function useCatalogoFiltros() {
  return useQuery({ queryKey: ['catalogo', 'filtros'], queryFn: catalogoApi.filtros, staleTime: cincoMinutos })
}

export function useCatalogoProdutos(filtro: FiltroCatalogo) {
  return useQuery({
    queryKey: ['catalogo', 'lista', filtro],
    queryFn: () => catalogoApi.listar(filtro),
    placeholderData: keepPreviousData,
  })
}

export function useCatalogoProduto(codigo: string) {
  return useQuery({ queryKey: ['catalogo', 'produto', codigo], queryFn: () => catalogoApi.obter(codigo) })
}
