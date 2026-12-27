import type { CatalogoProduto, Combinacao } from '../types/catalogo'
import { formatarDinheiro } from './formatos'
import { paraBusca } from './textosFormulario'

/** Produto cadastrado sem grade: a escolha não aparece na tela nem na mensagem. */
export const ehUnico = (valor: string) => ['unico', 'unica'].includes(paraBusca(valor))

const link = (numero: string, mensagem: string) => `https://wa.me/55${numero}?text=${encodeURIComponent(mensagem)}`

/** Link que abre a conversa com a loja, sem uma peça escolhida. */
export const linkConversa = (numero: string) => link(numero, 'Olá! Vi o catálogo e queria ajuda para encontrar uma peça.')

/** Link que abre a conversa com a loja e a mensagem da peça já escrita. */
export function linkWhatsApp(numero: string, produto: CatalogoProduto, { tamanho, cor }: Combinacao): string {
  const partes = [
    produto.nome,
    !ehUnico(tamanho) && `tamanho ${tamanho}`,
    !ehUnico(cor) && `cor ${cor}`,
  ].filter(Boolean)
  // O Intl separa "R$" do valor com um espaço especial, que alguns aparelhos mostram errado
  const preco = formatarDinheiro(produto.preco).replace(/\s/g, ' ')
  const pagina = `${location.origin}/catalogo/${encodeURIComponent(produto.codigo)}`
  const mensagem = `Olá! Tenho interesse nesta peça: ${partes.join(', ')} (código ${produto.codigo}), ${preco}.\n${pagina}`
  return link(numero, mensagem)
}
