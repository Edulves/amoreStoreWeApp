import { useState } from 'react'
import { mensagemDeErro } from '../../api/client'
import { useClientes } from '../../hooks/useClientes'
import { useValorAdiado } from '../../hooks/useValorAdiado'
import type { Cliente } from '../../types/cadastros'
import { formatarCpf, formatarTelefone } from '../../utils/formatos'
import { Campo } from '../Campo'
import '../compras/BuscarPeca.css'

interface Props {
  cliente: Cliente | null
  aoEscolher: (cliente: Cliente | null) => void
  aoCadastrar: () => void
}

/** Cliente da venda, opcional: pesquisa um cadastrado ou abre o cadastro de um novo. */
export function EscolherCliente({ cliente, aoEscolher, aoCadastrar }: Props) {
  const [busca, setBusca] = useState('')
  const adiada = useValorAdiado(busca.trim())
  const { data, error } = useClientes(adiada, 1)
  const mostrar = busca.trim() !== '' && adiada !== ''

  if (cliente)
    return (
      <div className="cliente-venda">
        <p>
          Cliente: <strong>{cliente.nome}</strong>
        </p>
        <button type="button" className="botao botao--texto" onClick={() => aoEscolher(null)}>
          Trocar cliente
        </button>
      </div>
    )

  return (
    <div className="buscar-peca">
      <Campo
        rotulo="Cliente"
        type="search"
        maxLength={120}
        dica="Opcional. Pesquise por nome, CPF ou telefone."
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} // não envia o formulário
      />
      {mostrar && error && (
        <p className="campo__erro" role="alert">
          {mensagemDeErro(error, 'Não foi possível pesquisar os clientes.')}
        </p>
      )}
      {mostrar && data?.total === 0 && <p role="status">Nenhum cliente encontrado.</p>}
      {mostrar && data && data.total > 0 && (
        <ul aria-label="Clientes encontrados">
          {data.itens.slice(0, 8).map((c) => (
            <li key={c.id}>
              <button
                type="button"
                disabled={!c.ativo}
                onClick={() => {
                  aoEscolher(c)
                  setBusca('')
                }}
              >
                <strong>{c.nome}</strong>
                <span>{c.ativo ? formatarTelefone(c.telefone) || formatarCpf(c.cpf) : 'Desativado'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {mostrar && data && data.total > 8 && (
        <p className="campo__dica">Mostrando 8 de {data.total}. Digite mais para refinar.</p>
      )}
      <button type="button" className="botao botao--texto" onClick={aoCadastrar}>
        Cadastrar cliente
      </button>
    </div>
  )
}
