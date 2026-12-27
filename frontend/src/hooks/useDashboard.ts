import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { dashboardApi } from '../api/dashboardApi'
import type { Periodo } from '../types/dashboard'

/** Vendas, compras e despesas mudam estes números; por isso a consulta é refeita sempre que a tela abre. */
export function useDashboard(periodo: Periodo) {
  return useQuery({
    queryKey: ['dashboard', periodo.de, periodo.ate],
    queryFn: () => dashboardApi.obter(periodo),
    placeholderData: keepPreviousData,
  })
}
