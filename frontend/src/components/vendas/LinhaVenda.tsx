import { useFormContext, useWatch } from 'react-hook-form'
import { mensagemDeErro } from '../../api/client'
import { useSaldosCompra } from '../../hooks/useEstoque'
import { contar, formatarData, formatarDinheiro, lerDinheiro, lerQuantidade } from '../../utils/formatos'
import { dividirEntreCompras } from '../../utils/origemVenda'
import type { FormularioDeVenda, ItemVenda } from './FormularioVenda'

interface Props {
  indice: number
  item: ItemVenda
  aoRemover: () => void
}

/** Uma peça da venda, com o preço cobrado e a compra de onde ela sai. */
export function LinhaVenda({ indice, item, aoRemover }: Props) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<FormularioDeVenda>()
  const { data: saldos, error } = useSaldosCompra(item.variacaoId)
  const atual = useWatch({ control, name: `itens.${indice}` }) ?? item
  const erros = errors.itens?.[indice]

  const estoque = saldos ? saldos.reduce((soma, s) => soma + s.quantidadeRestante, 0) : item.estoque
  const comSaldo = saldos?.filter((s) => s.quantidadeRestante > 0) ?? []
  const quantidade = lerQuantidade(atual.quantidade)
  const origens = dividirEntreCompras(comSaldo, quantidade, atual.compraItemId ? Number(atual.compraItemId) : null)
  const nome = `${item.produto} ${item.detalhe}`

  return (
    <tr>
      <td className="tabela__linha-toda">
        <span className="tabela__nome">{item.produto}</span>
        <span className="tabela__detalhe">{item.detalhe}</span>
        <span className="tabela__detalhe">
          Preço de venda {formatarDinheiro(item.precoVenda)}, {estoque} em estoque
        </span>
        {origens.length > 1 && (
          <span className="tabela__detalhe">
            Sai {origens.map((o) => `${contar(o.pecas, 'peça', 'peças')} da compra ${o.compraId}`).join(' e ')}
          </span>
        )}
        {(erros?.quantidade ?? erros?.precoFinal) && (
          <span className="campo__erro" role="alert">
            {erros?.quantidade?.message ?? erros?.precoFinal?.message}
          </span>
        )}
        {error && (
          <span className="campo__erro" role="alert">
            {mensagemDeErro(error, 'Não foi possível carregar as compras da peça.')}
          </span>
        )}
      </td>
      <td data-rotulo="Quantidade">
        <input
          inputMode="numeric"
          aria-label={`Quantidade de ${nome}`}
          aria-invalid={!!erros?.quantidade}
          {...register(`itens.${indice}.quantidade`, {
            validate: (v) => {
              if (lerQuantidade(v) < 1) return 'Informe a quantidade.'
              return lerQuantidade(v) <= estoque || `Há só ${contar(estoque, 'peça', 'peças')} em estoque.`
            },
          })}
        />
      </td>
      <td data-rotulo="Preço final (R$)">
        <input
          inputMode="decimal"
          aria-label={`Preço final por unidade de ${nome}`}
          aria-invalid={!!erros?.precoFinal}
          {...register(`itens.${indice}.precoFinal`, {
            validate: (v) => lerDinheiro(v) !== null || 'Informe o preço final. Exemplo: 89,90',
          })}
        />
      </td>
      <td data-rotulo="Sai da compra" className="tabela__linha-toda">
        <select aria-label={`Compra de origem de ${nome}`} {...register(`itens.${indice}.compraItemId`)}>
          {/* Vazio: a mais antiga com peças, sugerida pelo sistema */}
          <option value="">
            {comSaldo[0] ? `${comSaldo[0].compraId}, de ${formatarData(comSaldo[0].data)}` : 'Mais antiga'}
          </option>
          {comSaldo.slice(1).map((s) => (
            <option key={s.compraItemId} value={s.compraItemId}>
              {s.compraId}, de {formatarData(s.data)} ({contar(s.quantidadeRestante, 'resta', 'restam')})
            </option>
          ))}
        </select>
      </td>
      <td data-rotulo="Subtotal" className="tabela__valor">
        {formatarDinheiro(quantidade * (lerDinheiro(atual.precoFinal) ?? 0))}
      </td>
      <td>
        <button type="button" className="botao botao--texto" aria-label={`Remover ${nome}`} onClick={aoRemover}>
          Remover
        </button>
      </td>
    </tr>
  )
}
