import { api } from './client'
import type { Categoria, DadosCategoria } from '../types/cadastros'

export const categoriasApi = {
  listar: () => api.get<Categoria[]>('/categorias').then((r) => r.data),
  criar: (dados: DadosCategoria) => api.post<Categoria>('/categorias', dados).then((r) => r.data),
  atualizar: (id: number, dados: DadosCategoria) => api.put<Categoria>(`/categorias/${id}`, dados).then((r) => r.data),
}
