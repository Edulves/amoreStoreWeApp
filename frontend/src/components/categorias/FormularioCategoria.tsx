import { useForm } from 'react-hook-form'
import { useSalvarCategoria } from '../../hooks/useCategorias'
import type { Categoria, DadosCategoria, TipoCategoria } from '../../types/cadastros'
import { aplicarErros } from '../../utils/errosFormulario'
import { Campo } from '../Campo'

const textos: Record<TipoCategoria, { exemplos: string; desativar: string }> = {
  produto: {
    exemplos: 'Exemplos: Vestidos, Calças, Acessórios.',
    desativar: 'Desmarque para não usá-la em novos produtos.',
  },
  despesa: {
    exemplos: 'Exemplos: Transporte, Embalagem, Aluguel.',
    desativar: 'Desmarque para não usá-la em novas despesas.',
  },
}

interface Props {
  tipo: TipoCategoria
  /** Sem categoria, o formulário cria uma nova. */
  categoria?: Categoria
  aoSalvar: (c: Categoria) => void
}

export function FormularioCategoria({ tipo, categoria, aoSalvar }: Props) {
  const salvarCategoria = useSalvarCategoria(tipo, categoria?.id)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DadosCategoria>({ defaultValues: { nome: categoria?.nome ?? '', ativo: categoria?.ativo ?? true } })

  const salvar = handleSubmit(async (dados) => {
    try {
      aoSalvar(await salvarCategoria.mutateAsync(dados))
    } catch (erro) {
      aplicarErros(erro, ['nome', 'ativo'], setError)
    }
  })

  return (
    <form className="formulario" onSubmit={salvar} noValidate autoComplete="off">
      <Campo
        rotulo="Nome"
        dica={textos[tipo].exemplos}
        erro={errors.nome?.message}
        {...register('nome', { validate: (v) => v.trim() !== '' || 'Informe o nome da categoria.' })}
      />
      {categoria && (
        <label className="opcao">
          <input type="checkbox" {...register('ativo')} />
          <span>
            Categoria ativa
            <small>{textos[tipo].desativar}</small>
          </span>
        </label>
      )}
      {errors.root && (
        <p className="aviso aviso--erro" role="alert">
          {errors.root.message}
        </p>
      )}
      <div className="formulario__acoes">
        <button className="botao" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando…' : categoria ? 'Salvar alterações' : 'Cadastrar categoria'}
        </button>
      </div>
    </form>
  )
}
