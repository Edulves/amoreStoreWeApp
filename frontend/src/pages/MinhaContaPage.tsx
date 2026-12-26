import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useAuth } from '../auth/AuthContext'
import { Campo } from '../components/Campo'
import { Pagina } from '../components/Pagina'
import { aplicarErros } from '../utils/errosFormulario'
import { senhaNova } from '../utils/validacoes'

const esquema = z
  .object({
    senhaAtual: z.string().min(1, 'Informe a senha atual.'),
    novaSenha: senhaNova,
    confirmacao: z.string(),
  })
  .refine((d) => d.novaSenha === d.confirmacao, { path: ['confirmacao'], message: 'As senhas não são iguais.' })

type Dados = z.infer<typeof esquema>

export default function MinhaContaPage() {
  const { usuario, alterarSenha } = useAuth()
  const [alterada, setAlterada] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({
    resolver: zodResolver(esquema),
    defaultValues: { senhaAtual: '', novaSenha: '', confirmacao: '' },
  })

  const salvar = handleSubmit(async ({ senhaAtual, novaSenha }) => {
    setAlterada(false)
    try {
      await alterarSenha({ senhaAtual, novaSenha })
      reset()
      setAlterada(true)
    } catch (erro) {
      aplicarErros(erro, ['senhaAtual', 'novaSenha'], setError)
    }
  })

  return (
    <Pagina titulo="Minha conta" descricao={`${usuario?.nome}, ${usuario?.email}. Perfil: ${usuario?.perfil}.`}>
      <form className="formulario formulario--estreito" onSubmit={salvar} noValidate>
        <h2>Alterar senha</h2>
        {/* Ajuda o gerenciador de senhas a saber de qual conta é a senha nova */}
        <input type="email" autoComplete="username" value={usuario?.email ?? ''} readOnly hidden />
        <Campo
          rotulo="Senha atual"
          type="password"
          autoComplete="current-password"
          erro={errors.senhaAtual?.message}
          {...register('senhaAtual')}
        />
        <Campo
          rotulo="Nova senha"
          type="password"
          autoComplete="new-password"
          dica="Use pelo menos 8 caracteres."
          erro={errors.novaSenha?.message}
          {...register('novaSenha')}
        />
        <Campo
          rotulo="Repita a nova senha"
          type="password"
          autoComplete="new-password"
          erro={errors.confirmacao?.message}
          {...register('confirmacao')}
        />
        {errors.root && (
          <p className="aviso aviso--erro" role="alert">
            {errors.root.message}
          </p>
        )}
        {alterada && (
          <p className="aviso" role="status">
            Senha alterada. Os outros aparelhos conectados à sua conta precisarão entrar de novo.
          </p>
        )}
        <div className="formulario__acoes">
          <button className="botao" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Alterando…' : 'Alterar senha'}
          </button>
        </div>
      </form>
    </Pagina>
  )
}
