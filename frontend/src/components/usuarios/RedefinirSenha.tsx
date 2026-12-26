import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useRedefinirSenha } from '../../hooks/useUsuarios'
import type { UsuarioDetalhe } from '../../types/usuario'
import { aplicarErros } from '../../utils/errosFormulario'
import { senhaNova } from '../../utils/validacoes'
import { Campo } from '../Campo'

const esquema = z.object({ novaSenha: senhaNova })

export function RedefinirSenha({ usuario, aoSalvar }: { usuario: UsuarioDetalhe; aoSalvar: () => void }) {
  const redefinir = useRedefinirSenha(usuario.id)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof esquema>>({ resolver: zodResolver(esquema), defaultValues: { novaSenha: '' } })

  const salvar = handleSubmit(async ({ novaSenha }) => {
    try {
      await redefinir.mutateAsync(novaSenha)
      aoSalvar()
    } catch (erro) {
      aplicarErros(erro, ['novaSenha'], setError)
    }
  })

  return (
    <section className="painel__secao">
      <h3>Redefinir senha</h3>
      <p>Para quem esqueceu a senha. A pessoa sai de todos os aparelhos e entra com a senha nova.</p>
      <form className="formulario" onSubmit={salvar} noValidate>
        <Campo
          rotulo="Nova senha"
          type="password"
          autoComplete="new-password"
          dica="Use pelo menos 8 caracteres."
          erro={errors.novaSenha?.message}
          {...register('novaSenha')}
        />
        {errors.root && (
          <p className="aviso aviso--erro" role="alert">
            {errors.root.message}
          </p>
        )}
        <div className="formulario__acoes">
          <button className="botao botao--secundario" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Redefinindo…' : 'Redefinir senha'}
          </button>
        </div>
      </form>
    </section>
  )
}
