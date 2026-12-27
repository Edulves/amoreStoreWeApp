import type { ResultadoPaginado } from './cadastros'

export interface FiltroDespesas {
  /** Datas no formato AAAA-MM-DD. */
  de?: string
  ate?: string
  categoriaId?: number
  pagina: number
}

export interface DadosDespesa {
  data: string
  descricao: string
  valor: number
  categoriaId: number
}

export interface Despesa extends DadosDespesa {
  id: number
  categoria: string
  registradaPor: string
  criadoEm: string
}

export interface DespesasPaginadas extends ResultadoPaginado<Despesa> {
  /** Soma das despesas do filtro, em todas as páginas. */
  valorTotal: number
}
