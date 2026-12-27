import type { SaldoCompra } from '../types/estoque'

/**
 * De quais compras as peças saem: da escolhida e, se faltar, das outras, da mais antiga para a mais nova.
 * É a mesma regra do back-end, que continua sendo quem decide; aqui serve só para mostrar antes de salvar.
 */
export function dividirEntreCompras(saldos: SaldoCompra[], quantidade: number, compraItemId: number | null) {
  const escolhida = saldos.filter((s) => s.compraItemId === compraItemId)
  const outras = saldos.filter((s) => s.compraItemId !== compraItemId)
  let falta = quantidade
  return [...escolhida, ...outras].flatMap((s) => {
    const pecas = Math.min(falta, s.quantidadeRestante)
    falta -= pecas
    return pecas > 0 ? [{ compraId: s.compraId, pecas }] : []
  })
}
