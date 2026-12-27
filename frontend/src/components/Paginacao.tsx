import { contar } from '../utils/formatos'

interface Props {
  dados: { total: number; pagina: number; tamanhoPagina: number }
  /** Nome dos registros, no singular e no plural. */
  nomes: [string, string]
  aoMudar: (pagina: number) => void
}

/** Navegação entre páginas de uma lista. Não aparece quando tudo cabe em uma página. */
export function Paginacao({ dados, nomes, aoMudar }: Props) {
  const paginas = Math.ceil(dados.total / dados.tamanhoPagina)
  if (paginas <= 1) return null

  return (
    <nav className="paginacao" aria-label={`Páginas de ${nomes[1]}`}>
      <p role="status">
        Página {dados.pagina} de {paginas} ({contar(dados.total, ...nomes)})
      </p>
      <button
        type="button"
        className="botao botao--secundario"
        disabled={dados.pagina <= 1}
        onClick={() => aoMudar(dados.pagina - 1)}
      >
        Anterior
      </button>
      <button
        type="button"
        className="botao botao--secundario"
        disabled={dados.pagina >= paginas}
        onClick={() => aoMudar(dados.pagina + 1)}
      >
        Próxima
      </button>
    </nav>
  )
}
