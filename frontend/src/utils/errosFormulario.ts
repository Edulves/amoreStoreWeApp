import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { errosPorCampo, mensagemDeErro } from '../api/client'

/**
 * Leva os erros da API para o formulário: os de validação vão para os respectivos campos
 * e os demais viram uma mensagem geral (errors.root).
 */
export function aplicarErros<T extends FieldValues>(erro: unknown, campos: Path<T>[], setError: UseFormSetError<T>) {
  const recebidos = errosPorCampo(erro)
  const conhecidos = campos.filter((campo) => recebidos[campo])

  if (conhecidos.length === 0) {
    setError('root', { message: mensagemDeErro(erro) })
    return
  }
  conhecidos.forEach((campo, i) => setError(campo, { message: recebidos[campo] }, { shouldFocus: i === 0 }))
}
