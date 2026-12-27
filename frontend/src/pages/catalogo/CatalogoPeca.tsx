import { isAxiosError } from 'axios'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { urlFoto, urlMiniatura } from '../../api/produtosApi'
import { ErroConsulta } from '../../components/ErroConsulta'
import { useCatalogoLoja, useCatalogoProduto, useCatalogoProdutos } from '../../hooks/useCatalogo'
import type { CatalogoProduto } from '../../types/catalogo'
import { formatarDinheiro } from '../../utils/formatos'
import { ehUnico, linkWhatsApp } from '../../utils/whatsapp'
import { SemFoto } from './SemFoto'
import { Topo } from './Topo'
import { Vitrine } from './Vitrine'

export function CatalogoPeca() {
  const { codigo = '' } = useParams()
  const { data: produto, error, refetch } = useCatalogoProduto(codigo)
  const { data: loja } = useCatalogoLoja()
  const esgotada = isAxiosError(error) && error.response?.status === 404

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [codigo])

  useEffect(() => {
    document.title = [produto?.nome ?? 'Catálogo', loja?.nome].filter(Boolean).join(' | ')
  }, [produto, loja])

  return (
    <>
      <Topo>
        <Voltar />
      </Topo>
      <main className="catalogo__conteudo">
        {esgotada ? (
          <div className="catalogo__vazio">
            <h1>Esta peça não está mais disponível</h1>
            <p>Ela pode ter sido vendida. Veja o que temos agora no catálogo.</p>
            <Link className="botao" to="/catalogo">
              Ver o catálogo
            </Link>
          </div>
        ) : produto ? (
          <Detalhes key={produto.codigo} produto={produto} whatsApp={loja?.whatsApp ?? null} />
        ) : error ? (
          <ErroConsulta erro={error} mensagem="Não foi possível carregar a peça." tentarDeNovo={refetch} />
        ) : (
          <p className="catalogo__carregando">Carregando peça…</p>
        )}
        {(produto || esgotada) && <OutrasPecas codigo={codigo} />}
      </main>
    </>
  )
}

/** As peças mais novas da loja, fora a que está aberta. */
function OutrasPecas({ codigo }: { codigo: string }) {
  const { data } = useCatalogoProdutos({ busca: '', categoriaId: '', tamanho: '', cor: '', pagina: 1 })
  const outras = data?.itens.filter((p) => p.codigo !== codigo.toUpperCase()).slice(0, 4) ?? []
  if (outras.length === 0) return null

  return (
    <section className="outras">
      <h2>Veja também</h2>
      <Vitrine pecas={outras} />
    </section>
  )
}

/** Volta para a lista com os filtros de antes; quem chegou por um link vai para o começo do catálogo. */
function Voltar() {
  const navegar = useNavigate()
  const veioDaLista = useLocation().key !== 'default'

  return (
    <Link
      className="voltar"
      to="/catalogo"
      onClick={(e) => {
        if (!veioDaLista || e.ctrlKey || e.metaKey || e.shiftKey) return
        e.preventDefault()
        navegar(-1)
      }}
    >
      Voltar<span> ao catálogo</span>
    </Link>
  )
}

function Detalhes({ produto, whatsApp }: { produto: CatalogoProduto; whatsApp: string | null }) {
  const { combinacoes, fotos } = produto
  const tamanhos = [...new Set(combinacoes.map((c) => c.tamanho))]
  const cores = [...new Set(combinacoes.map((c) => c.cor))]
  const [foto, setFoto] = useState(0)
  // Com uma opção só, ela já vem escolhida
  const [tamanho, setTamanho] = useState(tamanhos.length === 1 ? tamanhos[0] : null)
  const [cor, setCor] = useState(cores.length === 1 ? cores[0] : null)
  const [avisar, setAvisar] = useState(false)
  const opcoes = useRef<HTMLDivElement>(null)

  const existe = (t: string | null, c: string | null) =>
    combinacoes.some((x) => (t === null || x.tamanho === t) && (c === null || x.cor === c))
  const escolha = combinacoes.find((x) => x.tamanho === tamanho && x.cor === cor)
  const falta = [tamanho === null && 'o tamanho', cor === null && 'a cor'].filter(Boolean).join(' e ')

  // Escolher algo que não existe com a outra opção desfaz a outra, em vez de travar a pessoa
  function escolherTamanho(t: string) {
    setTamanho(t)
    if (!existe(t, cor)) setCor(null)
  }
  function escolherCor(c: string) {
    setCor(c)
    if (!existe(tamanho, c)) setTamanho(null)
  }

  /** Mostra o que falta e leva até a primeira opção sem escolha, que pode estar fora da tela. */
  function pedirEscolha() {
    setAvisar(true)
    const grupo = [...(opcoes.current?.querySelectorAll('fieldset') ?? [])].find((g) => !g.querySelector(':checked'))
    grupo?.querySelector('input')?.focus({ preventScroll: true })
    grupo?.scrollIntoView({ block: 'center' })
  }

  return (
    <article className="peca">
      <div className="peca__fotos">
        {fotos.length > 0 ? (
          <img className="peca__foto" src={urlFoto(fotos[foto])} alt={`${produto.nome}, foto ${foto + 1} de ${fotos.length}`} />
        ) : (
          <SemFoto />
        )}
        {fotos.length > 1 && (
          <div className="peca__miniaturas" role="group" aria-label="Fotos">
            {fotos.map((id, i) => (
              <button
                key={id}
                type="button"
                aria-label={`Ver foto ${i + 1}`}
                aria-pressed={i === foto}
                onClick={() => setFoto(i)}
              >
                <img src={urlMiniatura(id)} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="peca__dados">
        <h1>{produto.nome}</h1>
        <p className="peca__preco preco">{formatarDinheiro(produto.preco)}</p>

        <div ref={opcoes}>
          {!tamanhos.every(ehUnico) && (
            <Opcoes
              titulo="Tamanho"
              valores={tamanhos}
              escolhido={tamanho}
              combina={(t) => existe(t, cor)}
              aoEscolher={escolherTamanho}
            />
          )}
          {!cores.every(ehUnico) && (
            <Opcoes titulo="Cor" valores={cores} escolhido={cor} combina={(c) => existe(tamanho, c)} aoEscolher={escolherCor} />
          )}
        </div>

        {whatsApp && (
          <div className="peca__acao">
            {avisar && falta && (
              <p className="campo__erro" role="alert">
                Escolha {falta} para continuar.
              </p>
            )}
            {escolha ? (
              <a className="botao" href={linkWhatsApp(whatsApp, produto, escolha)} target="_blank" rel="noreferrer">
                Chamar no WhatsApp
              </a>
            ) : (
              <button type="button" className="botao" onClick={pedirEscolha}>
                Chamar no WhatsApp
              </button>
            )}
          </div>
        )}

        {produto.descricao && <p className="peca__descricao">{produto.descricao}</p>}
        <p className="peca__codigo">
          {produto.categoria}, código {produto.codigo}
        </p>
      </div>
    </article>
  )
}

interface PropsOpcoes {
  titulo: string
  valores: string[]
  escolhido: string | null
  /** Se existe com a outra opção já escolhida. */
  combina: (valor: string) => boolean
  aoEscolher: (valor: string) => void
}

function Opcoes({ titulo, valores, escolhido, combina, aoEscolher }: PropsOpcoes) {
  const nome = useId()

  return (
    <fieldset className="opcoes">
      <legend>{titulo}</legend>
      {valores.map((v) => (
        <label key={v} className={combina(v) ? undefined : 'opcoes__fora'}>
          <input type="radio" name={nome} checked={v === escolhido} onChange={() => aoEscolher(v)} />
          <span>{v}</span>
        </label>
      ))}
    </fieldset>
  )
}
