import { api } from './client'
import type { Categoria, DadosCategoria, TipoCategoria } from '../types/cadastros'

const rotas: Record<TipoCategoria, string> = { produto: '/categorias', despesa: '/despesas/categorias' }

export const categoriasApi = {
  listar: (tipo: TipoCategoria) => api.get<Categoria[]>(rotas[tipo]).then((r) => r.data),
  criar: (tipo: TipoCategoria, dados: DadosCategoria) => api.post<Categoria>(rotas[tipo], dados).then((r) => r.data),
  atualizar: (tipo: TipoCategoria, id: number, dados: DadosCategoria) =>
    api.put<Categoria>(`${rotas[tipo]}/${id}`, dados).then((r) => r.data),
}
