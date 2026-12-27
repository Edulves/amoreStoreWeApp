export type SituacaoVenda = 'Concluida' | 'Cancelada'

export interface FiltroVendas {
  /** Datas no formato AAAA-MM-DD. */
  de?: string
  ate?: string
  situacao?: SituacaoVenda
  pagina: number
}

export interface VendaResumo {
  id: number
  /** Só a data, no formato AAAA-MM-DD. */
  data: string
  cliente: string | null
  registradaPor: string
  situacao: SituacaoVenda
  pecas: number
  total: number
  /** Sempre nulo para o Vendedor. */
  lucro: number | null
}

export interface DadosVenda {
  data: string
  clienteId: number | null
  observacoes: string | null
  itens: {
    variacaoId: number
    quantidade: number
    /** Por unidade. */
    precoFinal: number
    /** Nulo usa a compra mais antiga. */
    compraItemId: number | null
  }[]
}

/** Preços por unidade; o lucro é do item inteiro. */
export interface VendaItem {
  id: number
  variacaoId: number
  produto: string
  codigo: string
  tamanho: string
  cor: string
  sku: string
  compraId: number
  dataCompra: string
  quantidade: number
  precoVenda: number
  precoFinal: number
  /** Custo e lucro são sempre nulos para o Vendedor. */
  precoCusto: number | null
  lucro: number | null
}

export interface Venda {
  id: number
  data: string
  clienteId: number | null
  cliente: string | null
  observacoes: string | null
  registradaPor: string
  criadoEm: string
  situacao: SituacaoVenda
  canceladaPor: string | null
  canceladaEm: string | null
  motivoCancelamento: string | null
  total: number
  /** Negativo se as peças saíram por mais que o preço de venda. */
  desconto: number
  lucro: number | null
  itens: VendaItem[]
}
