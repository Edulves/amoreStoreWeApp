import { api } from './client'
import type { Cliente, DadosCliente, ResultadoPaginado } from '../types/cadastros'

export const clientesApi = {
  listar: (busca: string, pagina: number) =>
    api.get<ResultadoPaginado<Cliente>>('/clientes', { params: { busca, pagina } }).then((r) => r.data),
  criar: (dados: DadosCliente) => api.post<Cliente>('/clientes', dados).then((r) => r.data),
  atualizar: (id: number, dados: DadosCliente) => api.put<Cliente>(`/clientes/${id}`, dados).then((r) => r.data),
}
