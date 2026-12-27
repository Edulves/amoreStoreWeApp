import { Link } from 'react-router-dom'
import { urlFoto, urlMiniatura } from '../../api/produtosApi'
import type { CatalogoItem } from '../../types/catalogo'
import { formatarDinheiro } from '../../utils/formatos'
import { SemFoto } from './SemFoto'

/** Grade de peças. A miniatura tem 320 px de altura: telas de alta resolução recebem a foto inteira. */
export function Vitrine({ pecas }: { pecas: CatalogoItem[] }) {
  return (
    <ul className="vitrine">
      {pecas.map((p) => (
        <li key={p.codigo}>
          <Link to={`/catalogo/${encodeURIComponent(p.codigo)}`}>
            <span className="vitrine__foto">
              {p.capaId ? (
                <img
                  src={urlMiniatura(p.capaId)}
                  srcSet={`${urlMiniatura(p.capaId)} 240w, ${urlFoto(p.capaId)} 900w`}
                  sizes="(max-width: 760px) 50vw, 300px"
                  alt=""
                  loading="lazy"
                />
              ) : (
                <SemFoto />
              )}
            </span>
            <span className="vitrine__nome">{p.nome}</span>
            <span className="preco">{formatarDinheiro(p.preco)}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
