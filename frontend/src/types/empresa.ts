export interface DadosEmpresa {
  nome: string
  razaoSocial: string | null
  cnpj: string | null
  inscricaoEstadual: string | null
  telefone: string | null
  email: string | null
  cep: string | null
  logradouro: string | null
  numero: string | null
  complemento: string | null
  bairro: string | null
  cidade: string | null
  uf: string | null
}

/** Nome vazio indica que os dados da loja ainda não foram preenchidos. */
export interface Empresa extends DadosEmpresa {
  logoUrl: string | null
}
