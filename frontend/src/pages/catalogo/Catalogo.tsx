import '@fontsource-variable/jost/wght.css'
import { Navigate, Route, Routes } from 'react-router-dom'
import logoEscuro from '../../assets/logo-fundo-escuro.svg'
import { useCatalogoLoja } from '../../hooks/useCatalogo'
import { linkConversa } from '../../utils/whatsapp'
import { CatalogoLista } from './CatalogoLista'
import { CatalogoPeca } from './CatalogoPeca'
import './Catalogo.css'

/** Área dos clientes, sem login. */
export default function Catalogo() {
  return (
    <div className="catalogo">
      <Routes>
        <Route index element={<CatalogoLista />} />
        <Route path=":codigo" element={<CatalogoPeca />} />
        <Route path="*" element={<Navigate to="/catalogo" replace />} />
      </Routes>
      <Rodape />
    </div>
  )
}

function Rodape() {
  const { data: loja } = useCatalogoLoja()
  const lugar = [loja?.cidade, loja?.uf].filter(Boolean).join(', ')

  return (
    <footer className="rodape">
      <div className="rodape__conteudo">
        <div className="rodape__marca">
          <img src={logoEscuro} alt="Amore Store, inspirada em você" width={434} height={240} loading="lazy" />
          {lugar && <p>{lugar}</p>}
        </div>
        {loja?.whatsApp && (
          <div className="rodape__conversa">
            <h2>Não achou o que procurava?</h2>
            <p>Conte o que você quer vestir e a gente ajuda a procurar.</p>
            <a className="botao" href={linkConversa(loja.whatsApp)} target="_blank" rel="noreferrer">
              Falar com a loja
            </a>
          </div>
        )}
      </div>
    </footer>
  )
}
