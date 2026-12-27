import { isAxiosError } from 'axios'
import { useEffect, useId, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { urlFoto, urlMiniatura } from '../../api/produtosApi'
import { ErroConsulta } from '../../components/ErroConsulta'
import { useCatalogoLoja, useCatalogoProduto } from '../../hooks/useCatalogo'
import type { CatalogoProduto } from '../../types/catalogo'
import { formatarDinheiro } from '../../utils/formatos'
import { ehUnico, linkWhatsApp } from '../../utils/whatsapp'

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
      <Voltar />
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
        <p>Carregando peça…</p>
      )}
    </>
  )
}

/** Volta para a lista com os filtros de antes; quem chegou por um link vai para o começo do catálogo. */
function Voltar() {
  const navegar = useNavigate()
  const veioDaLista = useLocation().key !== 'default'

  return (
    <Link
      className="catalogo__voltar"
      to="/catalogo"
      onClick={(e) => {
        if (!veioDaLista || e.ctrlKey || e.metaKey || e.shiftKey) return
        e.preventDefault()
        navegar(-1)
      }}
    >
      Voltar ao catálogo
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

  return (
    <article className="peca">
      <div className="peca__fotos">
        {fotos.length > 0 ? (
          <img className="peca__foto" src={urlFoto(fotos[foto])} alt={`${produto.nome}, foto ${foto + 1} de ${fotos.length}`} />
        ) : (
          <span className="sem-foto">Foto em breve</span>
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
        <p className="peca__preco">{formatarDinheiro(produto.preco)}</p>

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

        {whatsApp && (
          <div className="peca__acao">
            {escolha ? (
              <a className="botao" href={linkWhatsApp(whatsApp, produto, escolha)} target="_blank" rel="noreferrer">
                Chamar no WhatsApp
              </a>
            ) : (
              <button type="button" className="botao" onClick={() => setAvisar(true)}>
                Chamar no WhatsApp
              </button>
            )}
            {avisar && falta && (
              <p className="campo__erro" role="alert">
                Escolha {falta} para continuar.
              </p>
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
