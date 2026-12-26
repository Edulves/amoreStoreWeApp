/** Formatadores de exibição. Se o valor estiver incompleto, devolvem o texto como foi digitado. */

export function formatarCnpj(valor: string | null): string {
  const v = (valor ?? '').replace(/[^0-9a-z]/gi, '').toUpperCase()
  if (v.length !== 14) return valor ?? ''
  return `${v.slice(0, 2)}.${v.slice(2, 5)}.${v.slice(5, 8)}/${v.slice(8, 12)}-${v.slice(12)}`
}

export function formatarTelefone(valor: string | null): string {
  const v = (valor ?? '').replace(/\D/g, '')
  if (v.length !== 10 && v.length !== 11) return valor ?? ''
  return `(${v.slice(0, 2)}) ${v.slice(2, -4)}-${v.slice(-4)}`
}

export function formatarCep(valor: string | null): string {
  const v = (valor ?? '').replace(/\D/g, '')
  return v.length === 8 ? `${v.slice(0, 5)}-${v.slice(5)}` : (valor ?? '')
}

const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

export const formatarDataHora = (iso: string) => dataHora.format(new Date(iso))
