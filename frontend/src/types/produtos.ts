export type FiltroEstoque = 'Todos' | 'ComEstoque' | 'SemEstoque'

export interface ProdutoResumo {
  id: number
  codigo: string
  nome: string
  categoria: string
  precoVenda: number
  estoque: number
  capaId: string | null
  exibirNoCatalogo: boolean
  ativo: boolean
}

export interface DadosVariacao {
  /** Nulo para uma combinação nova. */
  id: number | null
  tamanho: string
  cor: string
  sku: string | null
  codigoBarras: string | null
  ativo: boolean
}

export interface Variacao extends DadosVariacao {
  id: number
  sku: string
  estoque: number
  /** Já passou pelo estoque: pode ser desativada, mas não removida. */
  temHistorico: boolean
}

export interface DadosProduto {
  codigo: string | null
  nome: string
  descricao: string | null
  categoriaId: number
  fornecedorId: number | null
  precoVenda: number
  exibirNoCatalogo: boolean
  ativo: boolean
  variacoes: DadosVariacao[]
}

export interface Produto extends DadosProduto {
  id: number
  codigo: string
  categoria: string
  /** Sempre nulo para o Vendedor. */
  fornecedor: string | null
  variacoes: Variacao[]
  /** Ids das fotos, em ordem. A primeira é a capa. */
  fotos: string[]
}

export interface SugestoesGrade {
  tamanhos: string[]
  cores: string[]
}
