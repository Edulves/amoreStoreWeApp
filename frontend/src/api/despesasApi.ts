import { api } from './client'
import type { DadosDespesa, Despesa, DespesasPaginadas, FiltroDespesas } from '../types/despesas'

export const despesasApi = {
  listar: (filtro: FiltroDespesas) => api.get<DespesasPaginadas>('/despesas', { params: filtro }).then((r) => r.data),
  criar: (dados: DadosDespesa) => api.post<Despesa>('/despesas', dados).then((r) => r.data),
  atualizar: (id: number, dados: DadosDespesa) => api.put<Despesa>(`/despesas/${id}`, dados).then((r) => r.data),
  excluir: (id: number) => api.delete<void>(`/despesas/${id}`).then((r) => r.data),
}
