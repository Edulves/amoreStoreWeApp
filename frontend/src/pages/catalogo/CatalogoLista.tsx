import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Campo, CampoSelecao } from '../../components/Campo'
import { ErroConsulta } from '../../components/ErroConsulta'
import { Paginacao } from '../../components/Paginacao'
import { useCatalogoFiltros, useCatalogoLoja, useCatalogoProdutos } from '../../hooks/useCatalogo'
import { useValorAdiado } from '../../hooks/useValorAdiado'
import { contar } from '../../utils/formatos'
import '../../components/Tabela.css'
import { Abertura } from './Abertura'
import { Topo } from './Topo'
import { Vitrine } from './Vitrine'

type Filtro = 'busca' | 'categoria' | 'tamanho' | 'cor' | 'pagina'

const semFiltros = { busca: '', categoriaId: '', tamanho: '', cor: '', pagina: 1 }

/** Os filtros ficam no endereço: voltar de uma peça mantém a lista, e o link filtrado pode ser enviado. */
export function CatalogoLista() {
  const [parametros, setParametros] = useSearchParams()
  const ler = (nome: Filtro) => parametros.get(nome) ?? ''
  const buscaAtual = ler('busca')
  const [busca, setBusca] = useState(buscaAtual)
  const buscaAdiada = useValorAdiado(busca.trim())
  // O endereço mudou por fora do campo (logo da loja, botão voltar): o campo acompanha
  const [buscaVista, setBuscaVista] = useState(buscaAtual)
  if (buscaVista !== buscaAtual) {
    setBuscaVista(buscaAtual)
    if (buscaAtual !== buscaAdiada) setBusca(buscaAtual)
  }
  const pagina = Math.max(1, Math.floor(Number(ler('pagina'))) || 1)

  const { data: loja } = useCatalogoLoja()
  const { data: filtros } = useCatalogoFiltros()
  const { data, isPending, error, refetch } = useCatalogoProdutos({
    busca: buscaAtual,
    categoriaId: ler('categoria'),
    tamanho: ler('tamanho'),
    cor: ler('cor'),
    pagina,
  })
  const filtrando = (['busca', 'categoria', 'tamanho', 'cor'] as const).some((f) => ler(f) !== '')
  // Quem chega com filtros vai direto às peças. Depois disso não muda, nem ao voltar de uma peça
  // (por isso fica no histórico): a página não pula ao filtrar e a rolagem volta ao mesmo lugar
  const { state } = useLocation()
  const [comAbertura] = useState<boolean>(state?.comAbertura ?? (!filtrando && pagina === 1))
  const { data: novas, isPending: carregandoNovas } = useCatalogoProdutos(semFiltros)
  const pecas = useRef<HTMLElement>(null)
  const categorias = useRef<HTMLDivElement>(null)

  /** Mudar um filtro volta para a primeira página. */
  function mudar(nome: Filtro, valor: string) {
    setParametros(
      (atuais) => {
        if (nome !== 'pagina') atuais.delete('pagina')
        if (valor) atuais.set(nome, valor)
        else atuais.delete(nome)
        return atuais
      },
      { replace: nome !== 'pagina', state: { comAbertura } },
    )
  }

  useEffect(() => {
    if (buscaAdiada !== buscaAtual) mudar('busca', buscaAdiada)
    // Só quando a pessoa para de digitar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buscaAdiada])

  useEffect(() => {
    document.title = loja?.nome ? `Catálogo | ${loja.nome}` : 'Catálogo'
  }, [loja])

  // No celular a fila de categorias rola para o lado: a escolhida fica sempre à vista
  const categoriaAtual = ler('categoria')
  useEffect(() => {
    const fila = categorias.current
    const escolhida = fila?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (fila && escolhida) fila.scrollLeft = escolhida.offsetLeft - (fila.clientWidth - escolhida.offsetWidth) / 2
  }, [categoriaAtual, filtros])

  function limpar() {
    setBusca('')
    setParametros({}, { replace: true, state: { comAbertura } })
  }

  function irParaPecas(suave: boolean) {
    const animar = suave && !matchMedia('(prefers-reduced-motion: reduce)').matches
    pecas.current?.scrollIntoView({ behavior: animar ? 'smooth' : 'auto' })
    pecas.current?.focus({ preventScroll: true })
  }

  return (
    <>
      {comAbertura ? (
        <Abertura
          novidade={novas?.itens.find((p) => p.capaId)}
          carregando={carregandoNovas}
          temWhatsApp={Boolean(loja?.whatsApp)}
          aoVerPecas={() => irParaPecas(true)}
        />
      ) : (
        <Topo />
      )}

      <main className="catalogo__conteudo" ref={pecas} tabIndex={-1} aria-label="Peças">
        {!comAbertura && <h1 className="so-leitor">Catálogo</h1>}
        <div className="filtros-catalogo" role="search">
          {filtros && filtros.categorias.length > 1 && (
            <div className="categorias" ref={categorias} role="group" aria-label="Categoria">
              {[{ id: '', nome: 'Tudo' }, ...filtros.categorias].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={ler('categoria') === String(c.id)}
                  onClick={() => mudar('categoria', String(c.id))}
                >
                  {c.nome}
                </button>
              ))}
            </div>
          )}
          <Campo
            rotulo="O que você procura?"
            type="search"
            maxLength={120}
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <CampoSelecao rotulo="Tamanho" value={ler('tamanho')} onChange={(e) => mudar('tamanho', e.target.value)}>
            <option value="">Todos</option>
            {filtros?.tamanhos.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </CampoSelecao>
          <CampoSelecao rotulo="Cor" value={ler('cor')} onChange={(e) => mudar('cor', e.target.value)}>
            <option value="">Todas</option>
            {filtros?.cores.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </CampoSelecao>
        </div>

        {isPending && <p className="catalogo__carregando">Carregando peças…</p>}
        {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar o catálogo." tentarDeNovo={refetch} />}
        {data?.itens.length === 0 && (
          <div className="catalogo__vazio" role="status">
            <h2>{filtrando || pagina > 1 ? 'Nenhuma peça com estes filtros' : 'Nenhuma peça disponível agora'}</h2>
            <p>{filtrando || pagina > 1 ? 'Tente outro tamanho, cor ou palavra.' : 'Volte em breve para ver as novidades.'}</p>
            {(filtrando || pagina > 1) && (
              <button type="button" className="botao" onClick={limpar}>
                Ver todas as peças
              </button>
            )}
          </div>
        )}

        {data && data.itens.length > 0 && (
          <>
            <div className="catalogo__resumo">
              <p role="status">
                {contar(data.total, filtrando ? 'peça encontrada' : 'peça disponível', filtrando ? 'peças encontradas' : 'peças disponíveis')}
              </p>
              {filtrando && (
                <button type="button" className="botao botao--texto" onClick={limpar}>
                  Limpar filtros
                </button>
              )}
            </div>
            <Vitrine pecas={data.itens} />
            <Paginacao
              dados={data}
              nomes={['peça', 'peças']}
              aoMudar={(n) => {
                mudar('pagina', n > 1 ? String(n) : '')
                irParaPecas(false)
              }}
            />
          </>
        )}
      </main>
    </>
  )
}
