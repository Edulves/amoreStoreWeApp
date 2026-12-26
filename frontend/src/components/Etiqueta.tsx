import type { CSSProperties } from 'react'
import './Etiqueta.css'

interface Props {
  nome: string
  cidade?: string | null
  uf?: string | null
  logoUrl?: string | null
}

/** Identidade da loja desenhada como a etiqueta de tecido costurada numa roupa. */
export function Etiqueta({ nome, cidade, uf, logoUrl }: Props) {
  const texto = nome.trim() || 'Sua loja'
  const local = [cidade?.trim(), uf?.trim()].filter(Boolean).join(', ')

  // A maior palavra define o tamanho da letra: o nome quebra entre palavras, nunca no meio de uma
  const maiorPalavra = Math.max(...texto.split(/\s+/).map((p) => p.length))
  const tamanho = Math.min(1.35, Math.max(0.7, 11 / maiorPalavra))

  return (
    <div className="etiqueta" style={{ '--tamanho-nome': `${tamanho}rem` } as CSSProperties}>
      {logoUrl ? <img src={logoUrl} alt={texto} /> : <span className="etiqueta__nome">{texto}</span>}
      {local && <span className="etiqueta__local">{local}</span>}
    </div>
  )
}
