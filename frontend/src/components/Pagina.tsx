import { useEffect, type ReactNode } from 'react'

interface Props {
  titulo: string
  descricao?: string
  acao?: ReactNode
  children: ReactNode
}

/** Cabeçalho padrão das telas internas. Também define o título da aba do navegador. */
export function Pagina({ titulo, descricao, acao, children }: Props) {
  useEffect(() => {
    document.title = `${titulo} | Gestão da loja`
    return () => {
      document.title = 'Gestão da loja'
    }
  }, [titulo])

  return (
    <div className="pagina">
      <header className="pagina__topo">
        <div>
          <h1>{titulo}</h1>
          {descricao && <p>{descricao}</p>}
        </div>
        {acao}
      </header>
      {children}
    </div>
  )
}
