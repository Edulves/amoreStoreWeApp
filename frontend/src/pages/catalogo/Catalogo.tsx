import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { Etiqueta } from '../../components/Etiqueta'
import { useCatalogoLoja } from '../../hooks/useCatalogo'
import { CatalogoLista } from './CatalogoLista'
import { CatalogoPeca } from './CatalogoPeca'
import './Catalogo.css'

/** Área dos clientes, sem login. */
export default function Catalogo() {
  const { data: loja } = useCatalogoLoja()

  return (
    <div className="catalogo">
      <header className="catalogo__topo">
        <Link to="/catalogo" aria-label={`Catálogo de ${loja?.nome || 'nossa loja'}`}>
          {loja && <Etiqueta nome={loja.nome} cidade={loja.cidade} uf={loja.uf} logoUrl={loja.logoUrl} />}
        </Link>
      </header>
      <main className="catalogo__conteudo">
        <Routes>
          <Route index element={<CatalogoLista />} />
          <Route path=":codigo" element={<CatalogoPeca />} />
          <Route path="*" element={<Navigate to="/catalogo" replace />} />
        </Routes>
      </main>
    </div>
  )
}
