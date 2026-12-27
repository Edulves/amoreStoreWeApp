import { Link } from 'react-router-dom'
import { urlFoto } from '../../api/produtosApi'
import logoEscuro from '../../assets/logo-fundo-escuro.svg'
import type { CatalogoItem } from '../../types/catalogo'
import { formatarDinheiro } from '../../utils/formatos'

interface Props {
  /** A peça mais nova que tem foto. Sem ela, a abertura fica só com a marca e o texto. */
  novidade: CatalogoItem | undefined
  carregando: boolean
  temWhatsApp: boolean
  aoVerPecas: () => void
}

/** Primeira tela do catálogo: a marca e a peça mais nova da loja. */
export function Abertura({ novidade, carregando, temWhatsApp, aoVerPecas }: Props) {
  const comFoto = carregando || novidade !== undefined

  return (
    <header className={comFoto ? 'abertura' : 'abertura abertura--sem-foto'}>
      <div className="abertura__conteudo">
        <img className="abertura__logo" src={logoEscuro} alt="Amore Store, inspirada em você" width={434} height={240} />
        <h1>Encontre a peça que combina com você</h1>
        <div className="abertura__convite">
          <p>
            Tudo o que aparece aqui está disponível na loja.
            {temWhatsApp && ' Gostou de uma peça? É só chamar no WhatsApp.'}
          </p>
          <button type="button" className="botao" onClick={aoVerPecas}>
            Ver as peças
          </button>
        </div>
        {comFoto && (
          <div className="abertura__novidade">
            {novidade?.capaId && (
              <Link to={`/catalogo/${encodeURIComponent(novidade.codigo)}`}>
                <span className="abertura__foto">
                  <img src={urlFoto(novidade.capaId)} alt="" fetchPriority="high" />
                </span>
                <span className="abertura__legenda">
                  <span>{novidade.nome}</span>
                  <span className="preco">{formatarDinheiro(novidade.preco)}</span>
                </span>
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
