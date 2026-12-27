import { useState } from 'react'
import { mensagemDeErro } from '../../api/client'
import { useEstoque } from '../../hooks/useEstoque'
import { useValorAdiado } from '../../hooks/useValorAdiado'
import type { Peca } from '../../types/estoque'
import { Campo } from '../Campo'
import './BuscarPeca.css'

interface Props {
  /** Ids das variações que já estão na lista. */
  incluidas: number[]
  /** Na venda, só aparecem peças que podem sair do estoque. */
  soComEstoque?: boolean
  aoEscolher: (peca: Peca) => void
}

/** Pesquisa uma peça (produto, tamanho e cor). A pesquisa continua aberta para incluir várias seguidas. */
export function BuscarPeca({ incluidas, soComEstoque = false, aoEscolher }: Props) {
  const [busca, setBusca] = useState('')
  const adiada = useValorAdiado(busca.trim())
  const { data, error, isPlaceholderData } = useEstoque(
    { busca: adiada, estoque: soComEstoque ? 'ComEstoque' : 'Todos', somenteAtivas: true, pagina: 1 },
    adiada !== '',
  )
  const mostrar = busca.trim() !== '' && adiada !== ''

  return (
    <div className="buscar-peca">
      <Campo
        rotulo="Incluir peça"
        type="search"
        maxLength={120}
        dica="Pesquise por produto, tamanho, cor, SKU ou código de barras. Exemplo: blusa preto m"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          e.preventDefault() // não envia o formulário
          // Leitor de código de barras: com um só resultado, já inclui
          const unica = data?.total === 1 && !isPlaceholderData && adiada === busca.trim() ? data.itens[0] : undefined
          if (unica && !incluidas.includes(unica.variacaoId)) {
            aoEscolher(unica)
            setBusca('')
          }
        }}
      />
      {mostrar && error && (
        <p className="campo__erro" role="alert">
          {mensagemDeErro(error, 'Não foi possível pesquisar as peças.')}
        </p>
      )}
      {mostrar && data?.total === 0 && (
        <p role="status">
          Nenhuma peça encontrada. O produto precisa estar cadastrado{soComEstoque ? ', ativo e com estoque' : ' e ativo'}.
        </p>
      )}
      {mostrar && data && data.total > 0 && (
        <ul aria-label="Peças encontradas">
          {data.itens.map((p) => {
            const incluida = incluidas.includes(p.variacaoId)
            return (
              <li key={p.variacaoId}>
                <button type="button" disabled={incluida} onClick={() => aoEscolher(p)}>
                  <span>
                    <strong>{p.produto}</strong>, {p.tamanho} / {p.cor}
                  </span>
                  <span>{incluida ? 'Já incluída' : `${p.sku}, ${p.estoque} em estoque`}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {mostrar && data && data.total > data.itens.length && (
        <p className="campo__dica">Mostrando {data.itens.length} de {data.total}. Digite mais para refinar.</p>
      )}
    </div>
  )
}
