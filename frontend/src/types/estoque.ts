import type { FiltroEstoque } from './produtos'

/** Uma combinação de tamanho e cor, com o seu estoque. */
export interface Peca {
  variacaoId: number
  produtoId: number
  produto: string
  codigo: string
  tamanho: string
  cor: string
  sku: string
  precoVenda: number
  estoque: number
  ativo: boolean
}

export interface FiltroPecas {
  busca: string
  estoque: FiltroEstoque
  somenteAtivas?: boolean
  pagina: number
}

export interface SaldoCompra {
  compraItemId: number
  compraId: number
  /** Só a data, no formato AAAA-MM-DD. */
  data: string
  quantidade: number
  quantidadeRestante: number
  /** Peças em vendas não canceladas: só voltam ao estoque se a venda for cancelada. */
  vendidas: number
}

export type TipoAjuste = 'Perda' | 'Defeito' | 'Contagem'
export type TipoMovimentacao = TipoAjuste | 'Compra' | 'CorrecaoCompra' | 'Venda' | 'Devolucao'

export interface Movimentacao {
  id: number
  tipo: TipoMovimentacao
  /** Positiva na entrada e negativa na saída. */
  quantidade: number
  motivo: string | null
  compraId: number | null
  vendaId: number | null
  usuario: string
  criadoEm: string
}

export interface DadosAjuste {
  variacaoId: number
  tipo: TipoAjuste
  quantidade: number
  compraItemId: number | null
  motivo: string
}
