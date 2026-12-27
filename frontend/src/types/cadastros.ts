export interface Endereco {
  cep: string | null
  logradouro: string | null
  numero: string | null
  complemento: string | null
  bairro: string | null
  cidade: string | null
  uf: string | null
}

/** As categorias de produtos e as de despesas são cadastros separados, com os mesmos campos. */
export type TipoCategoria = 'produto' | 'despesa'

export interface DadosCategoria {
  nome: string
  ativo: boolean
}

export interface Categoria extends DadosCategoria {
  id: number
}

export interface DadosFornecedor extends Endereco {
  nome: string
  razaoSocial: string | null
  cnpj: string | null
  contato: string | null
  telefone: string | null
  email: string | null
  observacoes: string | null
  ativo: boolean
}

export interface Fornecedor extends DadosFornecedor {
  id: number
  criadoEm: string
}

export interface DadosCliente extends Endereco {
  nome: string
  cpf: string | null
  telefone: string | null
  email: string | null
  /** Só a data, no formato AAAA-MM-DD. */
  dataNascimento: string | null
  observacoes: string | null
  ativo: boolean
}

export interface Cliente extends DadosCliente {
  id: number
  criadoEm: string
}

/** Uma página de uma lista. "total" conta os registros de todas as páginas. */
export interface ResultadoPaginado<T> {
  itens: T[]
  total: number
  pagina: number
  tamanhoPagina: number
}
