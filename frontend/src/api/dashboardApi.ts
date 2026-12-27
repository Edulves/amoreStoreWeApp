import { api } from './client'
import type { Dashboard, Periodo } from '../types/dashboard'

export const dashboardApi = {
  obter: (periodo: Periodo) => api.get<Dashboard>('/dashboard', { params: periodo }).then((r) => r.data),
}
