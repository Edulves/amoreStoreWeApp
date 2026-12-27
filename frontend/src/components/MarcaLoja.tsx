import logoEscuro from '../assets/logo-fundo-escuro.svg'
import './MarcaLoja.css'

interface Props {
  nome: string
  cidade?: string | null
  uf?: string | null
  logoUrl?: string | null
}

/** Identidade da loja sobre a faixa escura: a logo enviada em Dados da loja ou, sem ela, a da Amore Store. */
export function MarcaLoja({ nome, cidade, uf, logoUrl }: Props) {
  const local = [cidade?.trim(), uf?.trim()].filter(Boolean).join(', ')

  return (
    <div className="marca-loja">
      {logoUrl ? (
        <img className="marca-loja__enviada" src={logoUrl} alt={nome.trim() || 'Logo da loja'} />
      ) : (
        <img src={logoEscuro} alt={nome.trim() || 'Amore Store'} width={434} height={240} />
      )}
      {local && <p>{local}</p>}
    </div>
  )
}
