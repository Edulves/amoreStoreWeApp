import type { Periodo } from '../types/dashboard'
import { dataParaCampo } from './formatos'

export type PeriodoPronto = 'hoje' | 'semana' | 'mes' | 'mes-passado' | 'ano'

export const periodosProntos: { id: PeriodoPronto; nome: string }[] = [
  { id: 'hoje', nome: 'Hoje' },
  { id: 'semana', nome: 'Esta semana' },
  { id: 'mes', nome: 'Este mês' },
  { id: 'mes-passado', nome: 'Mês passado' },
  { id: 'ano', nome: 'Este ano' },
]

/** Datas de um período pronto. Os que ainda não acabaram vão só até hoje. */
export function calcularPeriodo(id: PeriodoPronto): Periodo {
  const agora = new Date()
  const [ano, mes, dia] = [agora.getFullYear(), agora.getMonth(), agora.getDate()]
  const ate = dataParaCampo(agora)

  switch (id) {
    case 'hoje':
      return { de: ate, ate }
    case 'semana': // começa na segunda-feira, como no agrupamento da API
      return { de: dataParaCampo(new Date(ano, mes, dia - ((agora.getDay() + 6) % 7))), ate }
    case 'mes':
      return { de: dataParaCampo(new Date(ano, mes, 1)), ate }
    case 'mes-passado':
      return { de: dataParaCampo(new Date(ano, mes - 1, 1)), ate: dataParaCampo(new Date(ano, mes, 0)) }
    case 'ano':
      return { de: dataParaCampo(new Date(ano, 0, 1)), ate }
  }
}

/** Mensagem do problema, ou nulo se o período pode ser consultado. Mesmas regras da API. */
export function erroDoPeriodo({ de, ate }: Periodo): string | null {
  if (!de || !ate) return 'Informe as duas datas.'
  if (de < '2000-01-01') return 'Escolha datas a partir de 2000.'
  if (ate > dataParaCampo(new Date())) return 'O período vai no máximo até hoje.'
  if (de > ate) return 'O início deve ser antes do fim.'
  const limite = `${Number(de.slice(0, 4)) + 5}${de.slice(4)}`
  return ate >= limite ? 'Escolha um período de até 5 anos.' : null
}
