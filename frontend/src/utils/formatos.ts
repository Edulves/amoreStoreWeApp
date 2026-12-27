/** Formatadores de exibição. Se o valor estiver incompleto, devolvem o texto como foi digitado. */

export function formatarCnpj(valor: string | null): string {
  const v = (valor ?? '').replace(/[^0-9a-z]/gi, '').toUpperCase()
  if (v.length !== 14) return valor ?? ''
  return `${v.slice(0, 2)}.${v.slice(2, 5)}.${v.slice(5, 8)}/${v.slice(8, 12)}-${v.slice(12)}`
}

export function formatarCpf(valor: string | null): string {
  const v = (valor ?? '').replace(/\D/g, '')
  return v.length === 11 ? `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6, 9)}-${v.slice(9)}` : (valor ?? '')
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

/** Data sem hora (AAAA-MM-DD). Não passa por Date, que mudaria o dia conforme o fuso horário. */
export const formatarData = (data: string) => data.split('-').reverse().join('/')

/** Data no fuso do aparelho, no formato AAAA-MM-DD dos campos de data. */
export const dataParaCampo = (d: Date) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')

export const hoje = () => dataParaCampo(new Date())

const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const decimal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const formatarDinheiro = (valor: number) => reais.format(valor)

/** Texto de um campo de valor: 1234.5 vira "1.234,50". */
export const dinheiroParaCampo = (valor: number) => decimal.format(valor)

/** Lê "1.234,50", "1234,5" ou "89.90". Devolve null se não for um valor com até duas casas. */
export function lerDinheiro(texto: string): number | null {
  const v = texto.replace(/R\$|\s/g, '')
  if (/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(v)) return Number(v.replace(/\./g, '').replace(',', '.'))
  return /^\d+\.\d{1,2}$/.test(v) ? Number(v) : null
}

/** Lê uma quantidade de peças. Devolve 0 se não for um número inteiro. */
export const lerQuantidade = (texto: string) => (/^\d{1,6}$/.test(texto.trim()) ? Number(texto) : 0)

export const contar = (n: number, singular: string, plural: string) => `${n} ${n === 1 ? singular : plural}`
