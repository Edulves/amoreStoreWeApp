import type { Endereco } from './cadastros'

export interface DadosEmpresa extends Endereco {
  nome: string
  razaoSocial: string | null
  cnpj: string | null
  inscricaoEstadual: string | null
  telefone: string | null
  email: string | null
  /** Número que atende o catálogo. Vazio esconde o botão de conversa. */
  whatsApp: string | null
}

/** Nome vazio indica que os dados da loja ainda não foram preenchidos. */
export interface Empresa extends DadosEmpresa {
  logoUrl: string | null
}
