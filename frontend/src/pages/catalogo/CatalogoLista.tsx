import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { urlMiniatura } from '../../api/produtosApi'
import { Campo, CampoSelecao } from '../../components/Campo'
import { ErroConsulta } from '../../components/ErroConsulta'
import { Paginacao } from '../../components/Paginacao'
import { useCatalogoFiltros, useCatalogoLoja, useCatalogoProdutos } from '../../hooks/useCatalogo'
import { useValorAdiado } from '../../hooks/useValorAdiado'
import { formatarDinheiro } from '../../utils/formatos'
import '../../components/Tabela.css'

type Filtro = 'busca' | 'categoria' | 'tamanho' | 'cor' | 'pagina'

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

  /** Mudar um filtro volta para a primeira página. */
  function mudar(nome: Filtro, valor: string) {
    setParametros(
      (atuais) => {
        if (nome !== 'pagina') atuais.delete('pagina')
        if (valor) atuais.set(nome, valor)
        else atuais.delete(nome)
        return atuais
      },
      { replace: nome !== 'pagina' },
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

  function limpar() {
    setBusca('')
    setParametros({}, { replace: true })
  }

  return (
    <>
      <h1 className="so-leitor">Catálogo</h1>
      <div className="catalogo__filtros" role="search">
        <Campo
          rotulo="O que você procura?"
          type="search"
          maxLength={120}
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <CampoSelecao rotulo="Categoria" value={ler('categoria')} onChange={(e) => mudar('categoria', e.target.value)}>
          <option value="">Todas</option>
          {filtros?.categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </CampoSelecao>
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

      {isPending && <p>Carregando peças…</p>}
      {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar o catálogo." tentarDeNovo={refetch} />}
      {data?.itens.length === 0 && (
        <div className="catalogo__vazio" role="status">
          <p>{filtrando || pagina > 1 ? 'Nenhuma peça encontrada com estes filtros.' : 'Nenhuma peça disponível agora. Volte em breve.'}</p>
          {(filtrando || pagina > 1) && (
            <button type="button" className="botao botao--secundario" onClick={limpar}>
              Ver todas as peças
            </button>
          )}
        </div>
      )}

      {data && data.itens.length > 0 && (
        <>
          <ul className="vitrine">
            {data.itens.map((p) => (
              <li key={p.codigo}>
                <Link to={`/catalogo/${encodeURIComponent(p.codigo)}`}>
                  {p.capaId ? (
                    <img src={urlMiniatura(p.capaId)} alt="" loading="lazy" />
                  ) : (
                    <span className="sem-foto">Foto em breve</span>
                  )}
                  <span className="vitrine__nome">{p.nome}</span>
                  <span className="vitrine__preco">{formatarDinheiro(p.preco)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Paginacao
            dados={data}
            nomes={['peça', 'peças']}
            aoMudar={(n) => {
              mudar('pagina', n > 1 ? String(n) : '')
              window.scrollTo(0, 0)
            }}
          />
        </>
      )}
    </>
  )
}
