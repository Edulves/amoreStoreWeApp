import { api } from './client'
import type { ResultadoPaginado } from '../types/cadastros'
import type { DadosProduto, FiltroEstoque, Produto, ProdutoResumo, SugestoesGrade } from '../types/produtos'
import type { FotoReduzida } from '../utils/imagem'

export interface FiltroProdutos {
  busca: string
  categoriaId?: number
  estoque: FiltroEstoque
  pagina: number
}

export const urlFoto = (id: string) => `/api/fotos/${id}`
export const urlMiniatura = (id: string) => `/api/fotos/${id}/miniatura`

export const produtosApi = {
  listar: (filtro: FiltroProdutos) =>
    api.get<ResultadoPaginado<ProdutoResumo>>('/produtos', { params: filtro }).then((r) => r.data),
  obter: (id: number) => api.get<Produto>(`/produtos/${id}`).then((r) => r.data),
  sugestoesGrade: () => api.get<SugestoesGrade>('/produtos/sugestoes-grade').then((r) => r.data),
  criar: (dados: DadosProduto) => api.post<Produto>('/produtos', dados).then((r) => r.data),
  atualizar: (id: number, dados: DadosProduto) => api.put<Produto>(`/produtos/${id}`, dados).then((r) => r.data),
  enviarFoto: (id: number, foto: FotoReduzida) => {
    const corpo = new FormData()
    corpo.append('arquivo', foto.arquivo, 'foto.jpg')
    corpo.append('miniatura', foto.miniatura, 'miniatura.jpg')
    return api.post<Produto>(`/produtos/${id}/fotos`, corpo).then((r) => r.data)
  },
  ordenarFotos: (id: number, fotos: string[]) =>
    api.put<Produto>(`/produtos/${id}/fotos/ordem`, fotos).then((r) => r.data),
  removerFoto: (id: number, foto: string) => api.delete<Produto>(`/produtos/${id}/fotos/${foto}`).then((r) => r.data),
}
