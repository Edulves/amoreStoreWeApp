import { api } from './client'
import type { DadosEmpresa, Empresa } from '../types/empresa'

export const empresaApi = {
  obter: () => api.get<Empresa>('/empresa').then((r) => r.data),
  atualizar: (dados: DadosEmpresa) => api.put<Empresa>('/empresa', dados).then((r) => r.data),
  enviarLogo: (arquivo: File) => {
    const corpo = new FormData()
    corpo.append('arquivo', arquivo)
    return api.put<Empresa>('/empresa/logo', corpo).then((r) => r.data)
  },
  removerLogo: () => api.delete<Empresa>('/empresa/logo').then((r) => r.data),
}
