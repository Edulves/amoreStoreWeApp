import { api } from './client'
import type { ResultadoPaginado } from '../types/cadastros'
import type { Compra, CompraResumo, DadosCompra } from '../types/compras'

export const comprasApi = {
  listar: (pagina: number, fornecedorId?: number) =>
    api.get<ResultadoPaginado<CompraResumo>>('/compras', { params: { pagina, fornecedorId } }).then((r) => r.data),
  obter: (id: number) => api.get<Compra>(`/compras/${id}`).then((r) => r.data),
  criar: (dados: DadosCompra) => api.post<Compra>('/compras', dados).then((r) => r.data),
  atualizar: (id: number, dados: DadosCompra) => api.put<Compra>(`/compras/${id}`, dados).then((r) => r.data),
}
