import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import logoClaro from '../../assets/logo-fundo-claro.svg'

/** Barra clara com a logo, usada quando a página não começa pela abertura. */
export function Topo({ children }: { children?: ReactNode }) {
  return (
    <header className="topo">
      <div className="topo__voltar">{children}</div>
      <Link className="topo__logo" to="/catalogo">
        <img src={logoClaro} alt="Amore Store, início do catálogo" width={434} height={240} />
      </Link>
    </header>
  )
}
