import { useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useCategorias } from '../../hooks/useCategorias'
import { useFornecedores } from '../../hooks/useFornecedores'
import { useSalvarProduto } from '../../hooks/useProdutos'
import type { DadosProduto, Produto } from '../../types/produtos'
import { aplicarErros } from '../../utils/errosFormulario'
import { dinheiroParaCampo, lerDinheiro } from '../../utils/formatos'
import { opcoesCadastro } from '../../utils/opcoes'
import { paraBusca } from '../../utils/textosFormulario'
import { Campo, CampoSelecao, CampoTexto } from '../Campo'
import { MontarGrade } from './MontarGrade'

interface Linha {
  id: number | null
  tamanho: string
  cor: string
  sku: string
  codigoBarras: string
  ativo: boolean
}

interface Formulario {
  codigo: string
  nome: string
  descricao: string
  categoriaId: string
  fornecedorId: string
  precoVenda: string
  exibirNoCatalogo: boolean
  ativo: boolean
  variacoes: Linha[]
}

const paraFormulario = (p?: Produto): Formulario => ({
  codigo: p?.codigo ?? '',
  nome: p?.nome ?? '',
  descricao: p?.descricao ?? '',
  categoriaId: p ? String(p.categoriaId) : '',
  fornecedorId: p?.fornecedorId ? String(p.fornecedorId) : '',
  precoVenda: p ? dinheiroParaCampo(p.precoVenda) : '',
  exibirNoCatalogo: p?.exibirNoCatalogo ?? true,
  ativo: p?.ativo ?? true,
  variacoes: (p?.variacoes ?? []).map((v) => ({
    id: v.id,
    tamanho: v.tamanho,
    cor: v.cor,
    sku: v.sku,
    codigoBarras: v.codigoBarras ?? '',
    ativo: v.ativo,
  })),
})

const paraApi = (f: Formulario): DadosProduto => ({
  codigo: f.codigo.trim() || null,
  nome: f.nome.trim(),
  descricao: f.descricao.trim() || null,
  categoriaId: Number(f.categoriaId),
  fornecedorId: f.fornecedorId ? Number(f.fornecedorId) : null,
  precoVenda: lerDinheiro(f.precoVenda)!,
  exibirNoCatalogo: f.exibirNoCatalogo,
  ativo: f.ativo,
  variacoes: f.variacoes.map((v) => ({
    id: v.id,
    tamanho: v.tamanho.trim(),
    cor: v.cor.trim(),
    sku: v.sku.trim() || null,
    codigoBarras: v.codigoBarras.trim() || null,
    ativo: v.ativo,
  })),
})

const chaveGrade = (v: { tamanho: string; cor: string }) => `${paraBusca(v.tamanho)}|${paraBusca(v.cor)}`

/** Sem produto, o formulário cria um novo. */
export function FormularioProduto({ produto }: { produto?: Produto }) {
  const navegar = useNavigate()
  const salvarProduto = useSalvarProduto(produto?.id)
  const { data: categorias } = useCategorias()
  const { data: fornecedores } = useFornecedores()
  const [salvo, setSalvo] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    getValues,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Formulario>({ defaultValues: paraFormulario(produto) })
  const linhas = useFieldArray({ control, name: 'variacoes', keyName: 'chave' })

  const opcoesCategoria = opcoesCadastro(categorias, produto && { id: produto.categoriaId, nome: produto.categoria })
  const opcoesFornecedor = opcoesCadastro(fornecedores, produto && { id: produto.fornecedorId, nome: produto.fornecedor })

  const salvar = handleSubmit(async (dados) => {
    setSalvo(false)
    if (dados.variacoes.length === 0) {
      setError('root', { message: 'Adicione pelo menos uma combinação de tamanho e cor.' })
      return
    }
    try {
      const gravado = await salvarProduto.mutateAsync(paraApi(dados))
      if (produto) {
        reset(paraFormulario(gravado))
        setSalvo(true)
      } else {
        navegar(`/produtos/${gravado.id}`, {
          replace: true,
          state: { aviso: `${gravado.nome} cadastrado. Agora inclua as fotos e registre a compra das peças.` },
        })
      }
    } catch (erro) {
      aplicarErros(erro, ['codigo', 'nome', 'descricao', 'categoriaId', 'fornecedorId', 'precoVenda'], setError)
    }
  })

  function adicionar(combinacoes: { tamanho: string; cor: string }[]) {
    clearErrors('root')
    const existentes = new Set(getValues('variacoes').map(chaveGrade))
    linhas.append(
      combinacoes
        .filter((c) => !existentes.has(chaveGrade(c)))
        .map((c) => ({ ...c, id: null, sku: '', codigoBarras: '', ativo: true })),
      { shouldFocus: false },
    )
  }

  return (
    <form className="formulario" onSubmit={salvar} noValidate autoComplete="off">
      <h2>Dados do produto</h2>
      <Campo
        rotulo="Nome"
        colunas={4}
        maxLength={120}
        erro={errors.nome?.message}
        {...register('nome', { validate: (v) => v.trim() !== '' || 'Informe o nome do produto.' })}
      />
      <Campo
        rotulo="Código"
        colunas={2}
        maxLength={20}
        dica={produto ? undefined : 'Vazio, o sistema gera.'}
        erro={errors.codigo?.message}
        {...register('codigo')}
      />
      <CampoSelecao
        rotulo="Categoria"
        colunas={2}
        erro={errors.categoriaId?.message}
        {...register('categoriaId', { required: 'Escolha a categoria.' })}
      >
        <option value="">Escolha…</option>
        {opcoesCategoria.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nome}
          </option>
        ))}
      </CampoSelecao>
      <CampoSelecao
        rotulo="Fornecedor"
        colunas={2}
        erro={errors.fornecedorId?.message}
        {...register('fornecedorId')}
      >
        <option value="">Nenhum</option>
        {opcoesFornecedor.map((f) => (
          <option key={f.id} value={f.id}>
            {f.nome}
          </option>
        ))}
      </CampoSelecao>
      <Campo
        rotulo="Preço de venda (R$)"
        colunas={2}
        inputMode="decimal"
        placeholder="0,00"
        erro={errors.precoVenda?.message}
        {...register('precoVenda', {
          validate: (v) => (lerDinheiro(v) ?? 0) > 0 || 'Informe o preço. Exemplo: 89,90',
        })}
      />
      <CampoTexto
        rotulo="Descrição"
        dica="Tecido, caimento, medidas. Aparece no catálogo."
        maxLength={1000}
        erro={errors.descricao?.message}
        {...register('descricao')}
      />
      <label className="opcao">
        <input type="checkbox" {...register('exibirNoCatalogo')} />
        <span>
          Exibir no catálogo
          <small>Só aparece para os clientes enquanto houver peças em estoque.</small>
        </span>
      </label>
      {produto && (
        <label className="opcao">
          <input type="checkbox" {...register('ativo')} />
          <span>
            Produto ativo
            <small>Desmarque o que a loja não trabalha mais. O histórico é mantido.</small>
          </span>
        </label>
      )}

      <h2>Tamanhos e cores</h2>
      <MontarGrade aoAdicionar={adicionar} />

      {linhas.fields.length > 0 && (
        <table className="tabela tabela--campos">
          <thead>
            <tr>
              <th scope="col">Tamanho</th>
              <th scope="col">Cor</th>
              <th scope="col">SKU</th>
              <th scope="col">Código de barras</th>
              <th scope="col" className="tabela__valor">
                Estoque
              </th>
              <th scope="col">Ativa</th>
              <th scope="col">
                <span className="so-leitor">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {linhas.fields.map((linha, i) => {
              const gravada = produto?.variacoes.find((v) => v.id === linha.id)
              const nome = `${linha.tamanho} / ${linha.cor}`
              const erros = errors.variacoes?.[i]
              return (
                <tr key={linha.chave}>
                  <td data-rotulo="Tamanho">
                    <input
                      aria-label={`Tamanho de ${nome}`}
                      maxLength={20}
                      aria-invalid={!!erros?.tamanho}
                      {...register(`variacoes.${i}.tamanho`, { validate: (v) => v.trim() !== '' })}
                    />
                  </td>
                  <td data-rotulo="Cor">
                    <input
                      aria-label={`Cor de ${nome}`}
                      maxLength={40}
                      aria-invalid={!!erros?.cor}
                      {...register(`variacoes.${i}.cor`, { validate: (v) => v.trim() !== '' })}
                    />
                  </td>
                  <td data-rotulo="SKU">
                    <input
                      aria-label={`SKU de ${nome}`}
                      maxLength={40}
                      placeholder="Automático"
                      {...register(`variacoes.${i}.sku`)}
                    />
                  </td>
                  <td data-rotulo="Código de barras">
                    <input
                      aria-label={`Código de barras de ${nome}`}
                      maxLength={50}
                      // O leitor de código de barras envia Enter no fim
                      onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                      {...register(`variacoes.${i}.codigoBarras`)}
                    />
                  </td>
                  <td data-rotulo="Estoque" className="tabela__valor">
                    {gravada?.estoque ?? 0}
                  </td>
                  <td data-rotulo="Ativa">
                    <input type="checkbox" aria-label={`${nome} ativa`} {...register(`variacoes.${i}.ativo`)} />
                  </td>
                  <td>
                    {!gravada?.temHistorico && (
                      <button
                        type="button"
                        className="botao botao--texto"
                        aria-label={`Remover ${nome}`}
                        onClick={() => linhas.remove(i)}
                      >
                        Remover
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
      {errors.variacoes && (
        <p className="campo__erro" role="alert">
          Preencha o tamanho e a cor de todas as combinações.
        </p>
      )}

      {errors.root && (
        <p className="aviso aviso--erro" role="alert">
          {errors.root.message}
        </p>
      )}
      <div className="formulario__acoes">
        <button className="botao" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando…' : produto ? 'Salvar alterações' : 'Cadastrar produto'}
        </button>
        {salvo && (
          <p className="aviso" role="status">
            Alterações salvas.
          </p>
        )}
      </div>
    </form>
  )
}
