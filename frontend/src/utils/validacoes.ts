import { z } from 'zod'

/** Regras iguais às do back-end, que continua sendo quem decide. */
export const nomePessoa = z
  .string()
  .trim()
  .min(2, 'Informe o nome, com pelo menos 2 letras.')
  .max(120, 'O nome deve ter no máximo 120 caracteres.')

export const email = z
  .string()
  .trim()
  .min(1, 'Informe o e-mail.')
  .max(180, 'O e-mail deve ter no máximo 180 caracteres.')
  .pipe(z.email('E-mail inválido. Exemplo: nome@sualoja.com'))

export const senhaNova = z
  .string()
  .min(8, 'A senha deve ter pelo menos 8 caracteres.')
  .max(100, 'A senha deve ter no máximo 100 caracteres.')

export const perfil = z.enum(['Admin', 'Gerente', 'Vendedor'])
