export interface CatalogoLoja {
  nome: string
  cidade: string | null
  uf: string | null
  logoUrl: string | null
  /** DDD e número, só dígitos. */
  whatsApp: string | null
}

export interface CatalogoFiltros {
  categorias: { id: number; nome: string }[]
  tamanhos: string[]
  cores: string[]
}

export interface CatalogoItem {
  codigo: string
  nome: string
  preco: number
  capaId: string | null
}

export interface Combinacao {
  tamanho: string
  cor: string
}

export interface CatalogoProduto {
  codigo: string
  nome: string
  descricao: string | null
  categoria: string
  preco: number
  fotos: string[]
  /** Só as que têm peças em estoque. */
  combinacoes: Combinacao[]
}
