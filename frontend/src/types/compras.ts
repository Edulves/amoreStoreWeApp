export interface CompraResumo {
  id: number
  /** Só a data, no formato AAAA-MM-DD. */
  data: string
  fornecedor: string | null
  pecas: number
  restantes: number
  total: number
}

export interface DadosCompraItem {
  /** Nulo para um item novo. */
  id: number | null
  variacaoId: number
  quantidade: number
  custoUnitario: number
}

export interface CompraItem extends DadosCompraItem {
  id: number
  produto: string
  codigo: string
  tamanho: string
  cor: string
  sku: string
  quantidadeRestante: number
}

export interface DadosCompra {
  data: string
  fornecedorId: number | null
  observacoes: string | null
  itens: DadosCompraItem[]
}

export interface Compra extends DadosCompra {
  id: number
  fornecedor: string | null
  registradaPor: string
  criadoEm: string
  itens: CompraItem[]
}
