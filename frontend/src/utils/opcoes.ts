interface Opcao {
  id: number
  nome: string
}

/**
 * Opções de um select de cadastro: os ativos e o que já está gravado, mesmo desativado.
 * O gravado aparece antes de a lista chegar; sem isso, salvar nesse intervalo apagaria a escolha.
 */
export function opcoesCadastro(
  lista: (Opcao & { ativo: boolean })[] | undefined,
  atual: { id?: number | null; nome?: string | null } | undefined,
): Opcao[] {
  if (lista) return lista.filter((o) => o.ativo || o.id === atual?.id)
  return atual?.id && atual.nome ? [{ id: atual.id, nome: atual.nome }] : []
}
