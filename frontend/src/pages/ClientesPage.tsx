import { useState } from 'react'
import { Campo } from '../components/Campo'
import { FormularioCliente } from '../components/clientes/FormularioCliente'
import { ErroConsulta } from '../components/ErroConsulta'
import { Pagina } from '../components/Pagina'
import { Painel } from '../components/Painel'
import { useClientes } from '../hooks/useClientes'
import { useValorAdiado } from '../hooks/useValorAdiado'
import type { Cliente } from '../types/cadastros'
import { formatarCpf, formatarTelefone } from '../utils/formatos'
import '../components/Tabela.css'

export default function ClientesPage() {
  const [busca, setBusca] = useState('')
  const [pagina, setPagina] = useState(1)
  const buscaAdiada = useValorAdiado(busca.trim())
  const { data, isPending, error, refetch } = useClientes(buscaAdiada, pagina)
  const [painel, setPainel] = useState<Cliente | 'novo' | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const emEdicao = painel === 'novo' || painel === null ? undefined : painel
  const paginas = data ? Math.ceil(data.total / data.tamanhoPagina) : 0

  function abrir(novo: Cliente | 'novo') {
    setAviso(null)
    setPainel(novo)
  }

  function concluir(cliente: Cliente) {
    setPainel(null)
    setAviso(emEdicao ? `Alterações de ${cliente.nome} salvas.` : `Cliente ${cliente.nome} cadastrado.`)
  }

  return (
    <Pagina
      titulo="Clientes"
      descricao="Quem compra na loja, com contato e endereço."
      acao={
        <button type="button" className="botao" onClick={() => abrir('novo')}>
          Cadastrar cliente
        </button>
      }
    >
      {aviso && (
        <p className="aviso" role="status">
          {aviso}
        </p>
      )}

      <div className="filtro">
        <Campo
          rotulo="Pesquisar por nome, CPF ou telefone"
          type="search"
          maxLength={120}
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value)
            setPagina(1)
          }}
        />
      </div>

      {isPending && <p>Carregando clientes…</p>}
      {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar os clientes." tentarDeNovo={refetch} />}
      {data?.total === 0 && (
        <p role="status">{buscaAdiada ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado ainda.'}</p>
      )}

      {data && data.total > 0 && (
        <>
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">Telefone</th>
                <th scope="col" className="tabela__opcional">
                  Cidade
                </th>
                <th scope="col">
                  <span className="so-leitor">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.itens.map((c) => (
                <tr key={c.id} className={c.ativo ? undefined : 'tabela__desativado'}>
                  <td>
                    <span className="tabela__nome">{c.nome}</span>
                    {c.cpf && <span className="tabela__detalhe tabela__numero">{formatarCpf(c.cpf)}</span>}
                    {!c.ativo && <span className="tabela__situacao">Desativado</span>}
                  </td>
                  <td className="tabela__numero">{formatarTelefone(c.telefone)}</td>
                  <td className="tabela__opcional">{[c.cidade, c.uf].filter(Boolean).join(' / ')}</td>
                  <td>
                    <button
                      type="button"
                      className="botao botao--texto"
                      aria-label={`Editar ${c.nome}`}
                      onClick={() => abrir(c)}
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {paginas > 1 && (
            <nav className="paginacao" aria-label="Páginas de clientes">
              <p role="status">
                Página {data.pagina} de {paginas} ({data.total} clientes)
              </p>
              <button
                type="button"
                className="botao botao--secundario"
                disabled={pagina <= 1}
                onClick={() => setPagina(pagina - 1)}
              >
                Anterior
              </button>
              <button
                type="button"
                className="botao botao--secundario"
                disabled={pagina >= paginas}
                onClick={() => setPagina(pagina + 1)}
              >
                Próxima
              </button>
            </nav>
          )}
        </>
      )}

      {painel && (
        <Painel titulo={emEdicao ? `Editar ${emEdicao.nome}` : 'Cadastrar cliente'} aoFechar={() => setPainel(null)}>
          <FormularioCliente cliente={emEdicao} aoSalvar={concluir} />
        </Painel>
      )}
    </Pagina>
  )
}
