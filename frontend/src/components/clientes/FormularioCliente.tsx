import { FormProvider, useForm } from 'react-hook-form'
import { useSalvarCliente } from '../../hooks/useClientes'
import type { Cliente, DadosCliente } from '../../types/cadastros'
import { camposEndereco } from '../../utils/endereco'
import { aplicarErros } from '../../utils/errosFormulario'
import { formatarCpf, formatarTelefone } from '../../utils/formatos'
import { paraNulos, paraTextos } from '../../utils/textosFormulario'
import { Campo, CampoTexto } from '../Campo'
import { CamposEndereco } from '../CamposEndereco'

const campos = [
  'nome', 'cpf', 'telefone', 'email', 'dataNascimento', ...camposEndereco, 'observacoes',
] as const satisfies readonly (keyof DadosCliente)[]

type Formulario = Record<(typeof campos)[number], string> & { ativo: boolean }

interface Props {
  /** Sem cliente, o formulário cria um novo. */
  cliente?: Cliente
  aoSalvar: (c: Cliente) => void
}

export function FormularioCliente({ cliente, aoSalvar }: Props) {
  const salvarCliente = useSalvarCliente(cliente?.id)
  const form = useForm<Formulario>({
    defaultValues: { ...paraTextos(cliente, campos), ativo: cliente?.ativo ?? true },
  })
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = form

  const salvar = handleSubmit(async (dados) => {
    try {
      aoSalvar(
        await salvarCliente.mutateAsync({ ...paraNulos(dados, campos), nome: dados.nome.trim(), ativo: dados.ativo }),
      )
    } catch (erro) {
      aplicarErros(erro, [...campos, 'ativo'], setError)
    }
  })

  return (
    <FormProvider {...form}>
      <form className="formulario" onSubmit={salvar} noValidate autoComplete="off">
        <Campo
          rotulo="Nome"
          dica="Só o nome é obrigatório."
          erro={errors.nome?.message}
          {...register('nome', { validate: (v) => v.trim() !== '' || 'Informe o nome do cliente.' })}
        />
        <Campo
          rotulo="CPF"
          inputMode="numeric"
          colunas={3}
          erro={errors.cpf?.message}
          {...register('cpf', { onBlur: (e) => setValue('cpf', formatarCpf(e.target.value)) })}
        />
        <Campo
          rotulo="Nascimento"
          type="date"
          colunas={3}
          erro={errors.dataNascimento?.message}
          {...register('dataNascimento')}
        />
        <Campo
          rotulo="Telefone com DDD"
          type="tel"
          colunas={3}
          erro={errors.telefone?.message}
          {...register('telefone', { onBlur: (e) => setValue('telefone', formatarTelefone(e.target.value)) })}
        />
        <Campo rotulo="E-mail" type="email" colunas={3} erro={errors.email?.message} {...register('email')} />

        <CamposEndereco />

        <CampoTexto
          rotulo="Observações"
          dica="Tamanho que usa, preferências, melhor horário para contato."
          erro={errors.observacoes?.message}
          {...register('observacoes')}
        />
        {cliente && (
          <label className="opcao">
            <input type="checkbox" {...register('ativo')} />
            <span>
              Cliente ativo
              <small>Desmarque quem não compra mais. O histórico é mantido.</small>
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
            {isSubmitting ? 'Salvando…' : cliente ? 'Salvar alterações' : 'Cadastrar cliente'}
          </button>
        </div>
      </form>
    </FormProvider>
  )
}
