import { useForm } from 'react-hook-form'
import { useCancelarVenda } from '../../hooks/useVendas'
import type { Venda } from '../../types/vendas'
import { aplicarErros } from '../../utils/errosFormulario'
import { Campo } from '../Campo'

export function CancelarVenda({ venda, aoCancelar }: { venda: Venda; aoCancelar: () => void }) {
  const cancelar = useCancelarVenda(venda.id)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { motivo: '' } })

  const salvar = handleSubmit(async ({ motivo }) => {
    try {
      await cancelar.mutateAsync(motivo.trim())
      aoCancelar()
    } catch (erro) {
      aplicarErros(erro, ['motivo'], setError)
    }
  })

  return (
    <form className="formulario" onSubmit={salvar} noValidate autoComplete="off">
      <p style={{ margin: 0 }}>
        Todas as peças voltam ao estoque, nas compras de onde saíram. O cancelamento não pode ser desfeito.
      </p>
      <Campo
        rotulo="Motivo"
        maxLength={200}
        dica="Fica no histórico. Exemplo: o cliente devolveu a peça."
        erro={errors.motivo?.message}
        {...register('motivo', { validate: (v) => v.trim() !== '' || 'Informe o motivo do cancelamento.' })}
      />
      {errors.root && (
        <p className="aviso aviso--erro" role="alert">
          {errors.root.message}
        </p>
      )}
      <div className="formulario__acoes">
        <button className="botao" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Cancelando…' : 'Cancelar venda'}
        </button>
      </div>
    </form>
  )
}
