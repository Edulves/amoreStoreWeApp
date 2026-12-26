import { FormProvider, useForm } from 'react-hook-form'
import { useSalvarFornecedor } from '../../hooks/useFornecedores'
import type { DadosFornecedor, Fornecedor } from '../../types/cadastros'
import { camposEndereco } from '../../utils/endereco'
import { aplicarErros } from '../../utils/errosFormulario'
import { formatarCnpj, formatarTelefone } from '../../utils/formatos'
import { paraNulos, paraTextos } from '../../utils/textosFormulario'
import { Campo, CampoTexto } from '../Campo'
import { CamposEndereco } from '../CamposEndereco'

const campos = [
  'nome', 'razaoSocial', 'cnpj', 'contato', 'telefone', 'email', ...camposEndereco, 'observacoes',
] as const satisfies readonly (keyof DadosFornecedor)[]

type Formulario = Record<(typeof campos)[number], string> & { ativo: boolean }

interface Props {
  /** Sem fornecedor, o formulário cria um novo. */
  fornecedor?: Fornecedor
  aoSalvar: (f: Fornecedor) => void
}

export function FormularioFornecedor({ fornecedor, aoSalvar }: Props) {
  const salvarFornecedor = useSalvarFornecedor(fornecedor?.id)
  const form = useForm<Formulario>({
    defaultValues: { ...paraTextos(fornecedor, campos), ativo: fornecedor?.ativo ?? true },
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
        await salvarFornecedor.mutateAsync({
          ...paraNulos(dados, campos),
          nome: dados.nome.trim(),
          ativo: dados.ativo,
        }),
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
          dica="Como a loja conhece o fornecedor."
          erro={errors.nome?.message}
          {...register('nome', { validate: (v) => v.trim() !== '' || 'Informe o nome do fornecedor.' })}
        />
        <Campo rotulo="Razão social" erro={errors.razaoSocial?.message} {...register('razaoSocial')} />
        <Campo
          rotulo="CNPJ"
          erro={errors.cnpj?.message}
          {...register('cnpj', { onBlur: (e) => setValue('cnpj', formatarCnpj(e.target.value)) })}
        />

        <h2>Contato</h2>
        <Campo rotulo="Pessoa de contato" colunas={3} erro={errors.contato?.message} {...register('contato')} />
        <Campo
          rotulo="Telefone com DDD"
          type="tel"
          colunas={3}
          erro={errors.telefone?.message}
          {...register('telefone', { onBlur: (e) => setValue('telefone', formatarTelefone(e.target.value)) })}
        />
        <Campo rotulo="E-mail" type="email" erro={errors.email?.message} {...register('email')} />

        <CamposEndereco />

        <CampoTexto rotulo="Observações" erro={errors.observacoes?.message} {...register('observacoes')} />
        {fornecedor && (
          <label className="opcao">
            <input type="checkbox" {...register('ativo')} />
            <span>
              Fornecedor ativo
              <small>Desmarque quando a loja deixar de comprar dele. O histórico é mantido.</small>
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
            {isSubmitting ? 'Salvando…' : fornecedor ? 'Salvar alterações' : 'Cadastrar fornecedor'}
          </button>
        </div>
      </form>
    </FormProvider>
  )
}
