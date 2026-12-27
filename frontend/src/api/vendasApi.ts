import { api } from './client'
import type { ResultadoPaginado } from '../types/cadastros'
import type { DadosVenda, FiltroVendas, Venda, VendaResumo } from '../types/vendas'

export const vendasApi = {
  listar: (filtro: FiltroVendas) =>
    api.get<ResultadoPaginado<VendaResumo>>('/vendas', { params: filtro }).then((r) => r.data),
  obter: (id: number) => api.get<Venda>(`/vendas/${id}`).then((r) => r.data),
  registrar: (dados: DadosVenda) => api.post<Venda>('/vendas', dados).then((r) => r.data),
  cancelar: (id: number, motivo: string) =>
    api.post<Venda>(`/vendas/${id}/cancelamento`, { motivo }).then((r) => r.data),
}
