import { useFormContext } from 'react-hook-form'
import { camposEndereco, ufs } from '../utils/endereco'
import { formatarCep } from '../utils/formatos'
import { Campo, CampoSelecao } from './Campo'

type FormularioEndereco = Record<(typeof camposEndereco)[number], string>

/** Campos de endereço dos cadastros. Precisa estar dentro de um FormProvider com esses campos. */
export function CamposEndereco() {
  const {
    register,
    setValue,
    formState: { errors },
  } = useFormContext<FormularioEndereco>()

  return (
    <>
      <h2>Endereço</h2>
      <Campo
        rotulo="CEP"
        inputMode="numeric"
        colunas={2}
        erro={errors.cep?.message}
        {...register('cep', { onBlur: (e) => setValue('cep', formatarCep(e.target.value)) })}
      />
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
    </>
  )
}
