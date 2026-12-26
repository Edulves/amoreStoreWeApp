import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useAuth } from '../../auth/AuthContext'
import { useAtualizarUsuario, useCriarUsuario } from '../../hooks/useUsuarios'
import type { UsuarioDetalhe } from '../../types/usuario'
import { aplicarErros } from '../../utils/errosFormulario'
import { email, nomePessoa, perfil, senhaNova } from '../../utils/validacoes'
import { Campo, CampoSelecao } from '../Campo'

const dicaPerfil = 'Só o Admin gerencia usuários e altera os dados da loja.'

const opcoesPerfil = (
  <>
    <option value="Vendedor">Vendedor</option>
    <option value="Gerente">Gerente</option>
    <option value="Admin">Admin</option>
  </>
)

const esquemaNovo = z.object({ nome: nomePessoa, email, senha: senhaNova, perfil })

export function NovoUsuario({ aoSalvar }: { aoSalvar: (u: UsuarioDetalhe) => void }) {
  const criar = useCriarUsuario()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof esquemaNovo>>({
    resolver: zodResolver(esquemaNovo),
    defaultValues: { nome: '', email: '', senha: '', perfil: 'Vendedor' },
  })

  const salvar = handleSubmit(async (dados) => {
    try {
      aoSalvar(await criar.mutateAsync(dados))
    } catch (erro) {
      aplicarErros(erro, ['nome', 'email', 'senha', 'perfil'], setError)
    }
  })

  return (
    <form className="formulario" onSubmit={salvar} noValidate autoComplete="off">
      <Campo rotulo="Nome" erro={errors.nome?.message} {...register('nome')} />
      <Campo rotulo="E-mail" type="email" erro={errors.email?.message} {...register('email')} />
      <Campo
        rotulo="Senha inicial"
        type="password"
        autoComplete="new-password"
        dica="Pelo menos 8 caracteres. A pessoa pode trocá-la depois em Minha conta."
        erro={errors.senha?.message}
        {...register('senha')}
      />
      <CampoSelecao rotulo="Perfil" dica={dicaPerfil} erro={errors.perfil?.message} {...register('perfil')}>
        {opcoesPerfil}
      </CampoSelecao>
      {errors.root && (
        <p className="aviso aviso--erro" role="alert">
          {errors.root.message}
        </p>
      )}
      <div className="formulario__acoes">
        <button className="botao" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Criando…' : 'Criar usuário'}
        </button>
      </div>
    </form>
  )
}

const esquemaEdicao = z.object({ nome: nomePessoa, email, perfil, ativo: z.boolean() })

interface PropsEdicao {
  usuario: UsuarioDetalhe
  /** O admin não pode mudar o próprio perfil nem se desativar. */
  ehVoce: boolean
  aoSalvar: (u: UsuarioDetalhe) => void
}

export function EditarUsuario({ usuario, ehVoce, aoSalvar }: PropsEdicao) {
  const { atualizarUsuario } = useAuth()
  const atualizar = useAtualizarUsuario(usuario.id)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof esquemaEdicao>>({
    resolver: zodResolver(esquemaEdicao),
    defaultValues: { nome: usuario.nome, email: usuario.email, perfil: usuario.perfil, ativo: usuario.ativo },
  })

  const salvar = handleSubmit(async (dados) => {
    try {
      const salvo = await atualizar.mutateAsync(dados)
      if (ehVoce) atualizarUsuario({ nome: salvo.nome, email: salvo.email })
      aoSalvar(salvo)
    } catch (erro) {
      aplicarErros(erro, ['nome', 'email', 'perfil', 'ativo'], setError)
    }
  })

  return (
    <form className="formulario" onSubmit={salvar} noValidate autoComplete="off">
      <Campo rotulo="Nome" erro={errors.nome?.message} {...register('nome')} />
      <Campo rotulo="E-mail" type="email" erro={errors.email?.message} {...register('email')} />
      {ehVoce ? (
        <p className="campo__dica">
          Seu perfil é {usuario.perfil}. Para mudá-lo ou desativar sua conta, peça a outro Admin.
        </p>
      ) : (
        <>
          <CampoSelecao rotulo="Perfil" dica={dicaPerfil} erro={errors.perfil?.message} {...register('perfil')}>
            {opcoesPerfil}
          </CampoSelecao>
          <label className="opcao">
            <input type="checkbox" {...register('ativo')} />
            <span>
              Pode entrar no sistema
              <small>Desmarque quando a pessoa sair da loja. O histórico dela é mantido.</small>
            </span>
          </label>
        </>
      )}
      {errors.root && (
        <p className="aviso aviso--erro" role="alert">
          {errors.root.message}
        </p>
      )}
      <div className="formulario__acoes">
        <button className="botao" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando…' : 'Salvar alterações'}
        </button>
      </div>
    </form>
  )
}
