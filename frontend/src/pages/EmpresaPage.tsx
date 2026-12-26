import { useRef, useState, type ChangeEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { mensagemDeErro } from '../api/client'
import { Campo, CampoSelecao } from '../components/Campo'
import { Etiqueta } from '../components/Etiqueta'
import { Pagina } from '../components/Pagina'
import { useAtualizarEmpresa, useEmpresa, useEnviarLogo, useRemoverLogo } from '../hooks/useEmpresa'
import type { DadosEmpresa, Empresa } from '../types/empresa'
import { aplicarErros } from '../utils/errosFormulario'
import { formatarCep, formatarCnpj, formatarTelefone } from '../utils/formatos'
import './EmpresaPage.css'

const ufs = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ')

const campos = [
  'nome', 'razaoSocial', 'cnpj', 'inscricaoEstadual', 'telefone', 'email',
  'cep', 'logradouro', 'numero', 'complemento', 'bairro', 'cidade', 'uf',
] as const satisfies readonly (keyof DadosEmpresa)[]

type Formulario = Record<(typeof campos)[number], string>

/** A API usa null para campo vazio e guarda documentos sem pontuação; o formulário usa texto formatado. */
function paraFormulario(empresa: Empresa): Formulario {
  const textos = Object.fromEntries(campos.map((c) => [c, empresa[c] ?? ''])) as Formulario
  return {
    ...textos,
    cnpj: formatarCnpj(empresa.cnpj),
    telefone: formatarTelefone(empresa.telefone),
    cep: formatarCep(empresa.cep),
  }
}

function paraApi(dados: Formulario): DadosEmpresa {
  const valores = Object.fromEntries(campos.map((c) => [c, dados[c].trim() || null]))
  return { ...(valores as unknown as DadosEmpresa), nome: dados.nome.trim() }
}

export default function EmpresaPage() {
  const { data: empresa, error, refetch } = useEmpresa()

  return (
    <Pagina titulo="Dados da loja" descricao="Identificação, contato e endereço. O nome e a logo aparecem no menu para toda a equipe.">
      {empresa ? (
        <FormularioEmpresa empresa={empresa} />
      ) : error ? (
        <div className="aviso aviso--erro" role="alert">
          {mensagemDeErro(error, 'Não foi possível carregar os dados da loja.')}{' '}
          <button type="button" className="botao botao--texto" onClick={() => refetch()}>
            Tentar de novo
          </button>
        </div>
      ) : (
        <p>Carregando dados da loja…</p>
      )}
    </Pagina>
  )
}

function FormularioEmpresa({ empresa }: { empresa: Empresa }) {
  const atualizar = useAtualizarEmpresa()
  const [salvo, setSalvo] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Formulario>({ defaultValues: paraFormulario(empresa) })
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
  const comFormato = (campo: 'cnpj' | 'telefone' | 'cep', formatar: (v: string) => string) =>
    register(campo, { onBlur: (e) => setValue(campo, formatar(e.target.value)) })

  return (
    <div className="empresa">
      <aside className="empresa__etiqueta">
        <div className="empresa__tecido">
          <Etiqueta nome={nome} cidade={cidade} uf={uf} logoUrl={empresa.logoUrl} />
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

        <h2>Endereço</h2>
        <Campo rotulo="CEP" inputMode="numeric" colunas={2} erro={errors.cep?.message} {...comFormato('cep', formatarCep)} />
        <Campo rotulo="Rua ou avenida" colunas={4} erro={errors.logradouro?.message} {...register('logradouro')} />
        <Campo rotulo="Número" colunas={2} erro={errors.numero?.message} {...register('numero')} />
        <Campo rotulo="Complemento" colunas={4} erro={errors.complemento?.message} {...register('complemento')} />
        <Campo rotulo="Bairro" colunas={6} erro={errors.bairro?.message} {...register('bairro')} />
        <Campo rotulo="Cidade" colunas={4} erro={errors.cidade?.message} {...register('cidade')} />
        <CampoSelecao rotulo="Estado" colunas={2} erro={errors.uf?.message} {...register('uf')}>
          <option value="">Escolha</option>
          {ufs.map((sigla) => (
            <option key={sigla}>{sigla}</option>
          ))}
        </CampoSelecao>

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
      <p className="campo__dica">PNG, JPG ou WebP de até 1 MB. Sem logo, a etiqueta mostra o nome.</p>
      {erro && (
        <p className="campo__erro" role="alert">
          {mensagemDeErro(erro, 'Não foi possível atualizar a logo.')}
        </p>
      )}
    </div>
  )
}
