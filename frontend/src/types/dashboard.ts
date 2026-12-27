export interface Periodo {
  /** Datas no formato AAAA-MM-DD. */
  de: string
  ate: string
}

export type Agrupamento = 'Dia' | 'Semana' | 'Mes'

/** Lucro e despesas são nulos para o Vendedor. */
export interface PontoEvolucao extends Periodo {
  vendas: number
  faturamento: number
  lucroBruto: number | null
  despesas: number | null
}

export interface ProdutoVendido {
  id: number
  codigo: string
  nome: string
  capaId: string | null
  pecas: number
  faturamento: number
}

export interface DespesaCategoria {
  id: number
  categoria: string
  valor: number
}

/** Custo, lucros e despesas são nulos para o Vendedor. */
export interface Dashboard extends Periodo {
  vendas: number
  pecas: number
  faturamento: number
  custo: number | null
  lucroBruto: number | null
  despesas: number | null
  lucroLiquido: number | null
  agrupamento: Agrupamento
  evolucao: PontoEvolucao[]
  maisVendidos: ProdutoVendido[]
  despesasPorCategoria: DespesaCategoria[] | null
}
