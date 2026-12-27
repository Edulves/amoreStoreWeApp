import { useState } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useSalvarCompra } from '../../hooks/useCompras'
import { useFornecedores } from '../../hooks/useFornecedores'
import type { Compra } from '../../types/compras'
import type { Peca } from '../../types/estoque'
import { aplicarErros } from '../../utils/errosFormulario'
import { contar, dinheiroParaCampo, formatarDinheiro, hoje, lerDinheiro } from '../../utils/formatos'
import { opcoesCadastro } from '../../utils/opcoes'
import { Campo, CampoSelecao, CampoTexto } from '../Campo'
import { BuscarPeca } from './BuscarPeca'

interface Linha {
  id: number | null
  variacaoId: number
  produto: string
  detalhe: string
  quantidade: string
  custo: string
}

interface Formulario {
  data: string
  fornecedorId: string
  observacoes: string
  itens: Linha[]
}

const paraFormulario = (c?: Compra): Formulario => ({
  data: c?.data ?? hoje(),
  fornecedorId: c?.fornecedorId ? String(c.fornecedorId) : '',
  observacoes: c?.observacoes ?? '',
  itens: (c?.itens ?? []).map((i) => ({
    id: i.id,
    variacaoId: i.variacaoId,
    produto: i.produto,
    detalhe: `${i.tamanho} / ${i.cor}, ${i.sku}`,
    quantidade: String(i.quantidade),
    custo: dinheiroParaCampo(i.custoUnitario),
  })),
})

const lerQuantidade = (texto: string) => (/^\d{1,6}$/.test(texto.trim()) ? Number(texto) : 0)

/** Sem compra, o formulário registra uma nova. */
export function FormularioCompra({ compra }: { compra?: Compra }) {
  const navegar = useNavigate()
  const salvarCompra = useSalvarCompra(compra?.id)
  const { data: fornecedores } = useFornecedores()
  const [salvo, setSalvo] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    getValues,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Formulario>({ defaultValues: paraFormulario(compra) })
  const linhas = useFieldArray({ control, name: 'itens', keyName: 'chave' })
  const itens = useWatch({ control, name: 'itens' })

  const subtotal = (i: Linha) => lerQuantidade(i.quantidade) * (lerDinheiro(i.custo) ?? 0)
  const pecas = itens.reduce((soma, i) => soma + lerQuantidade(i.quantidade), 0)
  const total = itens.reduce((soma, i) => soma + subtotal(i), 0)

  const salvar = handleSubmit(async (dados) => {
    setSalvo(false)
    if (dados.itens.length === 0) {
      setError('root', { message: 'Inclua pelo menos uma peça na compra.' })
      return
    }
    try {
      const gravada = await salvarCompra.mutateAsync({
        data: dados.data,
        fornecedorId: dados.fornecedorId ? Number(dados.fornecedorId) : null,
        observacoes: dados.observacoes.trim() || null,
        itens: dados.itens.map((i) => ({
          id: i.id,
          variacaoId: i.variacaoId,
          quantidade: lerQuantidade(i.quantidade),
          custoUnitario: lerDinheiro(i.custo)!,
        })),
      })
      if (compra) {
        reset(paraFormulario(gravada))
        setSalvo(true)
      } else {
        const entrada = gravada.itens.reduce((soma, i) => soma + i.quantidade, 0)
        navegar(`/compras/${gravada.id}`, {
          replace: true,
          state: { aviso: `Compra registrada: ${contar(entrada, 'peça entrou', 'peças entraram')} no estoque.` },
        })
      }
    } catch (erro) {
      aplicarErros(erro, ['data', 'fornecedorId', 'observacoes'], setError)
    }
  })

  function incluir(p: Peca) {
    clearErrors('root')
    // Tamanhos e cores do mesmo produto costumam ter o mesmo custo
    const anterior = getValues('itens').findLast((i) => i.produto === p.produto)
    linhas.append(
      {
        id: null,
        variacaoId: p.variacaoId,
        produto: p.produto,
        detalhe: `${p.tamanho} / ${p.cor}, ${p.sku}`,
        quantidade: '1',
        custo: anterior?.custo ?? '',
      },
      { shouldFocus: false },
    )
  }

  return (
    <form className="formulario" onSubmit={salvar} noValidate autoComplete="off">
      <Campo
        rotulo="Data da compra"
        type="date"
        colunas={2}
        max={hoje()}
        erro={errors.data?.message}
        {...register('data', { required: 'Informe a data da compra.' })}
      />
      <CampoSelecao
        rotulo="Fornecedor"
        colunas={4}
        erro={errors.fornecedorId?.message}
        {...register('fornecedorId')}
      >
        <option value="">Sem fornecedor</option>
        {opcoesCadastro(fornecedores, compra && { id: compra.fornecedorId, nome: compra.fornecedor }).map((f) => (
          <option key={f.id} value={f.id}>
            {f.nome}
          </option>
        ))}
      </CampoSelecao>

      <h2>Peças</h2>
      <BuscarPeca incluidas={itens.map((i) => i.variacaoId)} aoEscolher={incluir} />

      {linhas.fields.length > 0 && (
        <table className="tabela tabela--campos">
          <thead>
            <tr>
              <th scope="col">Peça</th>
              <th scope="col">Quantidade</th>
              <th scope="col">Custo unitário (R$)</th>
              <th scope="col" className="tabela__valor">
                Subtotal
              </th>
              <th scope="col">
                <span className="so-leitor">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {linhas.fields.map((linha, i) => {
              const gravado = compra?.itens.find((item) => item.id === linha.id)
              const saiu = gravado ? gravado.quantidade - gravado.quantidadeRestante : 0
              const nome = `${linha.produto} ${linha.detalhe}`
              const erros = errors.itens?.[i]
              return (
                <tr key={linha.chave}>
                  <td className="tabela__linha-toda">
                    <span className="tabela__nome">{linha.produto}</span>
                    <span className="tabela__detalhe">{linha.detalhe}</span>
                    {saiu > 0 && (
                      <span className="tabela__detalhe">{contar(saiu, 'peça já saiu', 'peças já saíram')} do estoque</span>
                    )}
                    {(erros?.quantidade ?? erros?.custo) && (
                      <span className="campo__erro" role="alert">
                        {erros?.quantidade?.message ?? erros?.custo?.message}
                      </span>
                    )}
                  </td>
                  <td data-rotulo="Quantidade">
                    <input
                      inputMode="numeric"
                      aria-label={`Quantidade de ${nome}`}
                      aria-invalid={!!erros?.quantidade}
                      {...register(`itens.${i}.quantidade`, {
                        validate: (v) =>
                          lerQuantidade(v) >= Math.max(1, saiu) ||
                          (saiu > 0 ? `A quantidade não pode ser menor que ${saiu}.` : 'Informe a quantidade.'),
                      })}
                    />
                  </td>
                  <td data-rotulo="Custo unitário (R$)">
                    <input
                      inputMode="decimal"
                      placeholder="0,00"
                      aria-label={`Custo unitário de ${nome}`}
                      aria-invalid={!!erros?.custo}
                      {...register(`itens.${i}.custo`, {
                        validate: (v) => lerDinheiro(v) !== null || 'Informe o custo. Exemplo: 35,50',
                      })}
                    />
                  </td>
                  <td data-rotulo="Subtotal" className="tabela__valor">
                    {itens[i] && formatarDinheiro(subtotal(itens[i]))}
                  </td>
                  <td>
                    {saiu === 0 && (
                      <button
                        type="button"
                        className="botao botao--texto"
                        aria-label={`Remover ${nome}`}
                        onClick={() => linhas.remove(i)}
                      >
                        Remover
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td colSpan={2}>{contar(pecas, 'peça', 'peças')}</td>
              <td className="tabela__valor">{formatarDinheiro(total)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      )}

      <CampoTexto
        rotulo="Observações"
        dica="Número da nota, forma de pagamento, prazo."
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
          {isSubmitting ? 'Salvando…' : compra ? 'Salvar alterações' : 'Registrar compra'}
        </button>
        {salvo && (
          <p className="aviso" role="status">
            Alterações salvas.
          </p>
        )}
      </div>
    </form>
  )
}
