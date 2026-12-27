import { formatarCep, formatarCnpj, formatarCpf, formatarTelefone } from './formatos'

/**
 * A API usa null para campo vazio e guarda documentos sem pontuação; os formulários usam texto formatado.
 * Estas funções convertem de um lado para o outro.
 */
const formatadores: Record<string, (valor: string) => string> = {
  cnpj: formatarCnpj,
  cpf: formatarCpf,
  telefone: formatarTelefone,
  whatsApp: formatarTelefone,
  cep: formatarCep,
}

export function paraTextos<C extends string>(
  dados: Partial<Record<C, string | null>> | undefined,
  campos: readonly C[],
): Record<C, string> {
  const textos = campos.map((campo) => {
    const valor = dados?.[campo] ?? ''
    return [campo, formatadores[campo]?.(valor) ?? valor]
  })
  return Object.fromEntries(textos) as Record<C, string>
}

export function paraNulos<C extends string>(textos: Record<C, string>, campos: readonly C[]): Record<C, string | null> {
  return Object.fromEntries(campos.map((campo) => [campo, textos[campo].trim() || null])) as Record<C, string | null>
}

/** "  Calça  Jeans" vira "calca jeans", para pesquisar sem depender de acentos. */
export const paraBusca = (texto: string) =>
  texto.normalize('NFD').replace(/\p{Mn}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ')
