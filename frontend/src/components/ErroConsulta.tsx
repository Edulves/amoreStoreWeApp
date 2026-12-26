import { mensagemDeErro } from '../api/client'

interface Props {
  erro: unknown
  mensagem: string
  tentarDeNovo: () => void
}

/** Aviso para quando uma lista ou tela não carrega. */
export function ErroConsulta({ erro, mensagem, tentarDeNovo }: Props) {
  return (
    <div className="aviso aviso--erro" role="alert">
      {mensagemDeErro(erro, mensagem)}{' '}
      <button type="button" className="botao botao--texto" onClick={() => tentarDeNovo()}>
        Tentar de novo
      </button>
    </div>
  )
}
