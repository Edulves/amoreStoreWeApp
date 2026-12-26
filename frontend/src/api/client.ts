import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { AuthResponse } from '../types/auth'

/**
 * O access token fica só em memória (não em localStorage) para reduzir o risco de XSS.
 * O refresh token fica num cookie HttpOnly gerenciado pelo navegador.
 */
let accessToken: string | null = null
let aoExpirarSessao: (() => void) | null = null
let refreshEmAndamento: Promise<AuthResponse> | null = null

export const api = axios.create({ baseURL: '/api', withCredentials: true })

export function definirAccessToken(token: string | null) {
  accessToken = token
}

export function registrarAoExpirarSessao(fn: () => void) {
  aoExpirarSessao = fn
}

/**
 * Renova a sessão usando o cookie. Chamadas simultâneas compartilham a mesma requisição:
 * o back-end invalida um refresh token reutilizado, então ele não pode ser enviado duas vezes.
 */
export function renovarSessao(): Promise<AuthResponse> {
  refreshEmAndamento ??= api
    .post<AuthResponse>('/auth/refresh')
    .then((r) => {
      definirAccessToken(r.data.accessToken)
      return r.data
    })
    .finally(() => {
      refreshEmAndamento = null
    })
  return refreshEmAndamento
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

type ConfigComRetry = InternalAxiosRequestConfig & { _tentouRenovar?: boolean }

api.interceptors.response.use(
  (resposta) => resposta,
  async (erro: AxiosError) => {
    const original = erro.config as ConfigComRetry | undefined
    // Nestas rotas um 401 não significa token vencido, então não adianta renovar a sessão
    const ehRotaDeSessao = ['/auth/login', '/auth/refresh', '/auth/logout'].includes(original?.url ?? '')

    if (erro.response?.status === 401 && original && !original._tentouRenovar && !ehRotaDeSessao) {
      original._tentouRenovar = true
      try {
        await renovarSessao()
        return api(original)
      } catch {
        definirAccessToken(null)
        aoExpirarSessao?.()
      }
    }
    return Promise.reject(erro)
  },
)

/** Extrai a mensagem de erro de uma resposta ProblemDetails da API. */
export function mensagemDeErro(erro: unknown, padrao = 'Não foi possível concluir a operação.'): string {
  if (axios.isAxiosError(erro)) {
    if (!erro.response) return 'Não foi possível conectar ao servidor.'
    if (erro.response.status === 429) return 'Muitas tentativas. Aguarde um minuto e tente novamente.'
    const dados = erro.response.data as { title?: string; errors?: Record<string, string[]> } | undefined
    const primeiroErro = dados?.errors ? Object.values(dados.errors)[0]?.[0] : undefined
    return primeiroErro ?? dados?.title ?? padrao
  }
  return padrao
}

/** Erros de validação da API por campo, com a chave no formato do front ("RazaoSocial" vira "razaoSocial"). */
export function errosPorCampo(erro: unknown): Record<string, string> {
  if (!axios.isAxiosError(erro)) return {}
  const dados = erro.response?.data as { errors?: Record<string, string[]> } | undefined
  return Object.fromEntries(
    Object.entries(dados?.errors ?? {}).map(([campo, msgs]) => [campo.charAt(0).toLowerCase() + campo.slice(1), msgs[0]]),
  )
}
