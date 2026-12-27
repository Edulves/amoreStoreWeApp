import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { produtosApi, type FiltroProdutos } from '../api/produtosApi'
import type { DadosProduto, Produto } from '../types/produtos'
import { reduzirFoto } from '../utils/imagem'

const lista = ['produtos', 'lista']
const chave = (id: number) => ['produtos', 'detalhe', id]

export function useProdutos(filtro: FiltroProdutos) {
  return useQuery({
    queryKey: [...lista, filtro],
    queryFn: () => produtosApi.listar(filtro),
    placeholderData: keepPreviousData,
  })
}

/** Sem cache entre visitas: o formulário precisa abrir com os dados atuais, e não com os da última vez. */
export function useProduto(id: number) {
  return useQuery({ queryKey: chave(id), queryFn: () => produtosApi.obter(id), gcTime: 0 })
}

export function useSugestoesGrade() {
  return useQuery({ queryKey: ['produtos', 'sugestoes'], queryFn: produtosApi.sugestoesGrade })
}

function useMudancaProduto<T>(mutationFn: (dados: T) => Promise<Produto>) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (produto) => {
      cliente.setQueryData(chave(produto.id), produto)
      return Promise.all([
        cliente.invalidateQueries({ queryKey: lista }),
        cliente.invalidateQueries({ queryKey: ['produtos', 'sugestoes'] }),
        cliente.invalidateQueries({ queryKey: ['estoque'] }),
      ])
    },
  })
}

/** Sem id, cria; com id, altera. */
export const useSalvarProduto = (id?: number) =>
  useMudancaProduto((dados: DadosProduto) => (id ? produtosApi.atualizar(id, dados) : produtosApi.criar(dados)))

export const useEnviarFoto = (id: number) =>
  useMudancaProduto(async (arquivo: File) => produtosApi.enviarFoto(id, await reduzirFoto(arquivo)))

export const useOrdenarFotos = (id: number) =>
  useMudancaProduto((fotos: string[]) => produtosApi.ordenarFotos(id, fotos))

export const useRemoverFoto = (id: number) => useMudancaProduto((foto: string) => produtosApi.removerFoto(id, foto))
