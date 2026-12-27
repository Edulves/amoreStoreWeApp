import { useState } from 'react'
import { FormProvider, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useRegistrarVenda } from '../../hooks/useVendas'
import type { Cliente } from '../../types/cadastros'
import type { Peca } from '../../types/estoque'
import { aplicarErros } from '../../utils/errosFormulario'
import { contar, dinheiroParaCampo, formatarDinheiro, hoje, lerDinheiro, lerQuantidade } from '../../utils/formatos'
import { Campo, CampoTexto } from '../Campo'
import { FormularioCliente } from '../clientes/FormularioCliente'
import { BuscarPeca } from '../compras/BuscarPeca'
import { Painel } from '../Painel'
import { EscolherCliente } from './EscolherCliente'
import { LinhaVenda } from './LinhaVenda'

export interface ItemVenda {
  variacaoId: number
  produto: string
  detalhe: string
  precoVenda: number
  estoque: number
  quantidade: string
  precoFinal: string
  /** Vazio usa a compra mais antiga. */
  compraItemId: string
}

export interface FormularioDeVenda {
  data: string
  observacoes: string
  itens: ItemVenda[]
}

export function FormularioVenda() {
  const navegar = useNavigate()
  const registrar = useRegistrarVenda()
  const [cliente, setCliente] = useState<Cliente | null>(null)
  const [cadastrando, setCadastrando] = useState(false)
  const form = useForm<FormularioDeVenda>({ defaultValues: { data: hoje(), observacoes: '', itens: [] } })
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = form
  const linhas = useFieldArray({ control, name: 'itens', keyName: 'chave' })
  const itens = useWatch({ control, name: 'itens' })

  const somar = (valor: (i: ItemVenda) => number) =>
    itens.reduce((soma, i) => soma + lerQuantidade(i.quantidade) * valor(i), 0)
  const pecas = somar(() => 1)
  const total = somar((i) => lerDinheiro(i.precoFinal) ?? 0)
  // Preço ainda não digitado não conta como desconto
  const desconto = somar((i) => i.precoVenda - (lerDinheiro(i.precoFinal) ?? i.precoVenda))

  const salvar = handleSubmit(async (dados) => {
    if (dados.itens.length === 0) {
      setError('root', { message: 'Inclua pelo menos uma peça na venda.' })
      return
    }
    try {
      const venda = await registrar.mutateAsync({
        data: dados.data,
        clienteId: cliente?.id ?? null,
        observacoes: dados.observacoes.trim() || null,
        itens: dados.itens.map((i) => ({
          variacaoId: i.variacaoId,
          quantidade: lerQuantidade(i.quantidade),
          precoFinal: lerDinheiro(i.precoFinal)!,
          compraItemId: i.compraItemId ? Number(i.compraItemId) : null,
        })),
      })
      const saida = venda.itens.reduce((soma, i) => soma + i.quantidade, 0)
      navegar(`/vendas/${venda.id}`, {
        replace: true,
        state: { aviso: `Venda registrada: ${contar(saida, 'peça saiu', 'peças saíram')} do estoque.` },
      })
    } catch (erro) {
      aplicarErros(erro, ['data', 'observacoes'], setError)
    }
  })

  function incluir(p: Peca) {
    clearErrors('root')
    linhas.append(
      {
        variacaoId: p.variacaoId,
        produto: p.produto,
        detalhe: `${p.tamanho} / ${p.cor}, ${p.sku}`,
        precoVenda: p.precoVenda,
        estoque: p.estoque,
        quantidade: '1',
        precoFinal: dinheiroParaCampo(p.precoVenda),
        compraItemId: '',
      },
      { shouldFocus: false },
    )
  }

  return (
    <>
      <FormProvider {...form}>
        <form className="formulario" onSubmit={salvar} noValidate autoComplete="off">
          <Campo
            rotulo="Data da venda"
            type="date"
            colunas={2}
            max={hoje()}
            erro={errors.data?.message}
            {...register('data', { required: 'Informe a data da venda.' })}
          />
          <EscolherCliente cliente={cliente} aoEscolher={setCliente} aoCadastrar={() => setCadastrando(true)} />

          <h2>Peças</h2>
          <BuscarPeca soComEstoque incluidas={itens.map((i) => i.variacaoId)} aoEscolher={incluir} />

          {linhas.fields.length > 0 && (
            <table className="tabela tabela--campos tabela--venda">
              <thead>
                <tr>
                  <th scope="col">Peça</th>
                  <th scope="col">Quantidade</th>
                  <th scope="col">Preço final (R$)</th>
                  <th scope="col">Sai da compra</th>
                  <th scope="col" className="tabela__valor">
                    Subtotal
                  </th>
                  <th scope="col">
                    <span className="so-leitor">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {linhas.fields.map((linha, i) => (
                  <LinhaVenda key={linha.chave} indice={i} item={linha} aoRemover={() => linhas.remove(i)} />
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td>Total</td>
                  <td>{contar(pecas, 'peça', 'peças')}</td>
                  <td colSpan={2}>
                    {desconto > 0 && `Desconto de ${formatarDinheiro(desconto)}`}
                    {desconto < 0 && `Acréscimo de ${formatarDinheiro(-desconto)}`}
                  </td>
                  <td className="tabela__valor">{formatarDinheiro(total)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          )}

          <CampoTexto
            rotulo="Observações"
            dica="Forma de pagamento, entrega, combinado com o cliente."
            maxLength={500}
            erro={errors.observacoes?.message}
            {...register('observacoes')}
          />

          {errors.root && (
            <p className="aviso aviso--erro" role="alert">
              {errors.root.message}
            </p>
          )}
          <div className="formulario__acoes">
            <button className="botao" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Salvando…' : 'Registrar venda'}
            </button>
          </div>
        </form>
      </FormProvider>

      {/* Fora do formulário da venda: um <form> não pode ficar dentro de outro */}
      {cadastrando && (
        <Painel titulo="Cadastrar cliente" aoFechar={() => setCadastrando(false)}>
          <FormularioCliente
            aoSalvar={(novo) => {
              setCliente(novo)
              setCadastrando(false)
            }}
          />
        </Painel>
      )}
    </>
  )
}
