import { api } from './client'
import type { ResultadoPaginado } from '../types/cadastros'
import type { DadosAjuste, FiltroPecas, Movimentacao, Peca, SaldoCompra } from '../types/estoque'

export const estoqueApi = {
  listar: (filtro: FiltroPecas) =>
    api.get<ResultadoPaginado<Peca>>('/estoque', { params: filtro }).then((r) => r.data),
  saldos: (variacaoId: number) => api.get<SaldoCompra[]>(`/estoque/${variacaoId}/compras`).then((r) => r.data),
  movimentacoes: (variacaoId: number, pagina: number) =>
    api
      .get<ResultadoPaginado<Movimentacao>>(`/estoque/${variacaoId}/movimentacoes`, { params: { pagina } })
      .then((r) => r.data),
  ajustar: (dados: DadosAjuste) => api.post<Peca>('/estoque/ajustes', dados).then((r) => r.data),
}
