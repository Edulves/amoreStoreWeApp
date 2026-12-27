import { api } from './client'
import type { ResultadoPaginado } from '../types/cadastros'
import type { CatalogoFiltros, CatalogoItem, CatalogoLoja, CatalogoProduto } from '../types/catalogo'

export interface FiltroCatalogo {
  busca: string
  categoriaId: string
  tamanho: string
  cor: string
  pagina: number
}

export const catalogoApi = {
  loja: () => api.get<CatalogoLoja>('/catalogo/loja').then((r) => r.data),
  filtros: () => api.get<CatalogoFiltros>('/catalogo/filtros').then((r) => r.data),
  listar: ({ categoriaId, ...filtro }: FiltroCatalogo) =>
    api
      .get<ResultadoPaginado<CatalogoItem>>('/catalogo/produtos', {
        params: { ...filtro, categoriaId: Number(categoriaId) || undefined },
      })
      .then((r) => r.data),
  obter: (codigo: string) =>
    api.get<CatalogoProduto>(`/catalogo/produtos/${encodeURIComponent(codigo)}`).then((r) => r.data),
}
