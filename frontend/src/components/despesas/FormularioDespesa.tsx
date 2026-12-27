import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { useCategorias } from '../../hooks/useCategorias'
import { useSalvarDespesa } from '../../hooks/useDespesas'
import type { Despesa } from '../../types/despesas'
import { aplicarErros } from '../../utils/errosFormulario'
import { dinheiroParaCampo, hoje, lerDinheiro } from '../../utils/formatos'
import { opcoesCadastro } from '../../utils/opcoes'
import { Campo, CampoSelecao } from '../Campo'

interface Props {
  /** Sem despesa, o formulário registra uma nova. */
  despesa?: Despesa
  aoSalvar: (d: Despesa) => void
}

export function FormularioDespesa({ despesa, aoSalvar }: Props) {
  const salvarDespesa = useSalvarDespesa(despesa?.id)
  const { data: categorias } = useCategorias('despesa')
  const opcoes = opcoesCadastro(categorias, despesa && { id: despesa.categoriaId, nome: despesa.categoria })
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      descricao: despesa?.descricao ?? '',
      valor: despesa ? dinheiroParaCampo(despesa.valor) : '',
      data: despesa?.data ?? hoje(),
      categoriaId: despesa ? String(despesa.categoriaId) : '',
    },
  })

  const salvar = handleSubmit(async (dados) => {
    try {
      aoSalvar(
        await salvarDespesa.mutateAsync({
          data: dados.data,
          descricao: dados.descricao.trim(),
          valor: lerDinheiro(dados.valor)!,
          categoriaId: Number(dados.categoriaId),
        }),
      )
    } catch (erro) {
      aplicarErros(erro, ['descricao', 'valor', 'data', 'categoriaId'], setError)
    }
  })

  if (categorias && opcoes.length === 0)
    return (
      <p>
        Toda despesa tem uma categoria, e ainda não há nenhuma ativa.{' '}
        <Link to="/despesas/categorias">Cadastrar categorias</Link>
      </p>
    )

  return (
    <form className="formulario" onSubmit={salvar} noValidate autoComplete="off">
      <Campo
        rotulo="Descrição"
        maxLength={120}
        dica="Exemplo: frete da compra em São Paulo."
        erro={errors.descricao?.message}
        {...register('descricao', { validate: (v) => v.trim() !== '' || 'Informe a descrição da despesa.' })}
      />
      <Campo
        rotulo="Valor (R$)"
        colunas={3}
        inputMode="decimal"
        placeholder="0,00"
        erro={errors.valor?.message}
        {...register('valor', { validate: (v) => (lerDinheiro(v) ?? 0) > 0 || 'Informe o valor. Exemplo: 45,90' })}
      />
      <Campo
        rotulo="Data"
        colunas={3}
        type="date"
        max={hoje()}
        erro={errors.data?.message}
        {...register('data', { required: 'Informe a data da despesa.' })}
      />
      <CampoSelecao
        rotulo="Categoria"
        erro={errors.categoriaId?.message}
        {...register('categoriaId', { required: 'Escolha a categoria.' })}
      >
        <option value="">Escolha…</option>
        {opcoes.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nome}
          </option>
        ))}
      </CampoSelecao>
      {errors.root && (
        <p className="aviso aviso--erro" role="alert">
          {errors.root.message}
        </p>
      )}
      <div className="formulario__acoes">
        <button className="botao" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando…' : despesa ? 'Salvar alterações' : 'Registrar despesa'}
        </button>
      </div>
    </form>
  )
}
