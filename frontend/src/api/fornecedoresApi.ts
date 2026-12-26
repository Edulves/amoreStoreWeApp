import { api } from './client'
import type { Fornecedor, DadosFornecedor } from '../types/cadastros'

export const fornecedoresApi = {
  listar: () => api.get<Fornecedor[]>('/fornecedores').then((r) => r.data),
  criar: (dados: DadosFornecedor) => api.post<Fornecedor>('/fornecedores', dados).then((r) => r.data),
  atualizar: (id: number, dados: DadosFornecedor) => api.put<Fornecedor>(`/fornecedores/${id}`, dados).then((r) => r.data),
}
