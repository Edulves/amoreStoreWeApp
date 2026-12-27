import { useRef, useState, type ChangeEvent } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { mensagemDeErro } from '../api/client'
import { Campo } from '../components/Campo'
import { CamposEndereco } from '../components/CamposEndereco'
import { ErroConsulta } from '../components/ErroConsulta'
import { MarcaLoja } from '../components/MarcaLoja'
import { Pagina } from '../components/Pagina'
import { useAtualizarEmpresa, useEmpresa, useEnviarLogo, useRemoverLogo } from '../hooks/useEmpresa'
import type { DadosEmpresa, Empresa } from '../types/empresa'
import { aplicarErros } from '../utils/errosFormulario'
import { camposEndereco } from '../utils/endereco'
import { formatarCnpj, formatarTelefone } from '../utils/formatos'
import { paraNulos, paraTextos } from '../utils/textosFormulario'
import './EmpresaPage.css'

const campos = [
  'nome', 'razaoSocial', 'cnpj', 'inscricaoEstadual', 'telefone', 'email', 'whatsApp', ...camposEndereco,
] as const satisfies readonly (keyof DadosEmpresa)[]

type Formulario = Record<(typeof campos)[number], string>

const paraFormulario = (empresa: Empresa): Formulario => paraTextos(empresa, campos)

const paraApi = (dados: Formulario): DadosEmpresa => ({ ...paraNulos(dados, campos), nome: dados.nome.trim() })

export default function EmpresaPage() {
  const { data: empresa, error, refetch } = useEmpresa()

  return (
    <Pagina titulo="Dados da loja" descricao="Identificação, contato e endereço. A logo e a cidade aparecem no menu para toda a equipe.">
      {empresa ? (
        <FormularioEmpresa empresa={empresa} />
      ) : error ? (
        <ErroConsulta erro={error} mensagem="Não foi possível carregar os dados da loja." tentarDeNovo={refetch} />
      ) : (
        <p>Carregando dados da loja…</p>
      )}
    </Pagina>
  )
}

function FormularioEmpresa({ empresa }: { empresa: Empresa }) {
  const atualizar = useAtualizarEmpresa()
  const [salvo, setSalvo] = useState(false)
  const form = useForm<Formulario>({ defaultValues: paraFormulario(empresa) })
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = form
  const [nome, cidade, uf] = useWatch({ control, name: ['nome', 'cidade', 'uf'] })

  const salvar = handleSubmit(async (dados) => {
    setSalvo(false)
    try {
      reset(paraFormulario(await atualizar.mutateAsync(paraApi(dados))))
      setSalvo(true)
    } catch (erro) {
      aplicarErros(erro, [...campos], setError)
    }
  })

  /** Aplica a pontuação quando a pessoa sai do campo. */
  const comFormato = (campo: 'cnpj' | 'telefone' | 'whatsApp', formatar: (v: string) => string) =>
    register(campo, { onBlur: (e) => setValue(campo, formatar(e.target.value)) })

  return (
    <div className="empresa">
      <aside className="empresa__marca">
        <div className="empresa__previa">
          <MarcaLoja nome={nome} cidade={cidade} uf={uf} logoUrl={empresa.logoUrl} />
        </div>
        <Logo empresa={empresa} />
      </aside>

      <form className="formulario" onSubmit={salvar} noValidate>
        <h2>Identificação</h2>
        <Campo
          rotulo="Nome da loja"
          erro={errors.nome?.message}
          {...register('nome', { validate: (v) => v.trim() !== '' || 'Informe o nome da loja.' })}
        />
        <Campo rotulo="Razão social" erro={errors.razaoSocial?.message} {...register('razaoSocial')} />
        <Campo rotulo="CNPJ" colunas={3} erro={errors.cnpj?.message} {...comFormato('cnpj', formatarCnpj)} />
        <Campo
          rotulo="Inscrição estadual"
          colunas={3}
          erro={errors.inscricaoEstadual?.message}
          {...register('inscricaoEstadual')}
        />

        <h2>Contato</h2>
        <Campo
          rotulo="Telefone com DDD"
          type="tel"
          colunas={3}
          erro={errors.telefone?.message}
          {...comFormato('telefone', formatarTelefone)}
        />
        <Campo rotulo="E-mail" type="email" colunas={3} erro={errors.email?.message} {...register('email')} />
        <Campo
          rotulo="WhatsApp do catálogo, com DDD"
          type="tel"
          dica="Recebe as mensagens dos clientes e fica visível no catálogo. Vazio, o botão de WhatsApp não aparece."
          erro={errors.whatsApp?.message}
          {...comFormato('whatsApp', formatarTelefone)}
        />

        <FormProvider {...form}>
          <CamposEndereco />
        </FormProvider>

        {errors.root && (
          <p className="aviso aviso--erro" role="alert">
            {errors.root.message}
          </p>
        )}
        <div className="formulario__acoes">
          <button className="botao" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Salvando…' : 'Salvar dados da loja'}
          </button>
          {salvo && (
            <p className="aviso" role="status">
              Dados da loja salvos.
            </p>
          )}
        </div>
      </form>
    </div>
  )
}

function Logo({ empresa }: { empresa: Empresa }) {
  const enviar = useEnviarLogo()
  const remover = useRemoverLogo()
  const arquivoRef = useRef<HTMLInputElement>(null)
  const ocupado = enviar.isPending || remover.isPending
  const erro = enviar.error ?? remover.error

  if (!empresa.nome) return <p className="campo__dica">Salve os dados da loja para poder enviar a logo.</p>

  function aoEscolher(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    e.target.value = '' // permite escolher o mesmo arquivo de novo
    if (!arquivo) return
    remover.reset()
    enviar.mutate(arquivo)
  }

  return (
    <div className="empresa__logo">
      <input ref={arquivoRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={aoEscolher} />
      <button
        type="button"
        className="botao botao--secundario"
        disabled={ocupado}
        onClick={() => arquivoRef.current?.click()}
      >
        {enviar.isPending ? 'Enviando…' : empresa.logoUrl ? 'Trocar logo' : 'Enviar logo'}
      </button>
      {empresa.logoUrl && (
        <button
          type="button"
          className="botao botao--texto"
          disabled={ocupado}
          onClick={() => {
            enviar.reset()
            remover.mutate()
          }}
        >
          Remover logo
        </button>
      )}
      <p className="campo__dica">PNG, JPG ou WebP de até 1 MB. Sem enviar uma, o menu usa a logo da Amore Store.</p>
      {erro && (
        <p className="campo__erro" role="alert">
          {mensagemDeErro(erro, 'Não foi possível atualizar a logo.')}
        </p>
      )}
    </div>
  )
}
