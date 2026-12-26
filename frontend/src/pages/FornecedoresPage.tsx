import { useState } from 'react'
import { Campo } from '../components/Campo'
import { ErroConsulta } from '../components/ErroConsulta'
import { FormularioFornecedor } from '../components/fornecedores/FormularioFornecedor'
import { Pagina } from '../components/Pagina'
import { Painel } from '../components/Painel'
import { useFornecedores } from '../hooks/useFornecedores'
import type { Fornecedor } from '../types/cadastros'
import { formatarCnpj, formatarTelefone } from '../utils/formatos'
import { paraBusca } from '../utils/textosFormulario'
import '../components/Tabela.css'

/** São poucos fornecedores, então a lista vem inteira e a pesquisa é feita aqui mesmo. */
function filtrar(fornecedores: Fornecedor[], busca: string) {
  const termo = paraBusca(busca)
  if (!termo) return fornecedores
  return fornecedores.filter((f) =>
    [f.nome, f.razaoSocial, f.contato, f.cnpj, formatarCnpj(f.cnpj)].some((t) => t && paraBusca(t).includes(termo)),
  )
}

export default function FornecedoresPage() {
  const { data: fornecedores, isPending, error, refetch } = useFornecedores()
  const [busca, setBusca] = useState('')
  const [painel, setPainel] = useState<Fornecedor | 'novo' | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const emEdicao = painel === 'novo' || painel === null ? undefined : painel
  const encontrados = filtrar(fornecedores ?? [], busca)

  function abrir(novo: Fornecedor | 'novo') {
    setAviso(null)
    setPainel(novo)
  }

  function concluir(fornecedor: Fornecedor) {
    setPainel(null)
    setAviso(emEdicao ? `Alterações de ${fornecedor.nome} salvas.` : `Fornecedor ${fornecedor.nome} cadastrado.`)
  }

  return (
    <Pagina
      titulo="Fornecedores"
      descricao="De quem a loja compra as mercadorias."
      acao={
        <button type="button" className="botao" onClick={() => abrir('novo')}>
          Cadastrar fornecedor
        </button>
      }
    >
      {aviso && (
        <p className="aviso" role="status">
          {aviso}
        </p>
      )}
      {isPending && <p>Carregando fornecedores…</p>}
      {error && (
        <ErroConsulta erro={error} mensagem="Não foi possível carregar os fornecedores." tentarDeNovo={refetch} />
      )}
      {fornecedores?.length === 0 && <p>Nenhum fornecedor cadastrado ainda.</p>}

      {fornecedores && fornecedores.length > 0 && (
        <>
          <div className="filtro">
            <Campo
              rotulo="Pesquisar por nome, contato ou CNPJ"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          {encontrados.length === 0 ? (
            <p role="status">Nenhum fornecedor encontrado.</p>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th scope="col">Nome</th>
                  <th scope="col">Contato</th>
                  <th scope="col" className="tabela__opcional">
                    Cidade
                  </th>
                  <th scope="col">
                    <span className="so-leitor">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {encontrados.map((f) => (
                  <tr key={f.id} className={f.ativo ? undefined : 'tabela__desativado'}>
                    <td>
                      <span className="tabela__nome">{f.nome}</span>
                      {f.cnpj && <span className="tabela__detalhe tabela__numero">{formatarCnpj(f.cnpj)}</span>}
                      {!f.ativo && <span className="tabela__situacao">Desativado</span>}
                    </td>
                    <td>
                      {f.contato}
                      {f.telefone && (
                        <span className="tabela__detalhe tabela__numero">{formatarTelefone(f.telefone)}</span>
                      )}
                    </td>
                    <td className="tabela__opcional">{[f.cidade, f.uf].filter(Boolean).join(' / ')}</td>
                    <td>
                      <button
                        type="button"
                        className="botao botao--texto"
                        aria-label={`Editar ${f.nome}`}
                        onClick={() => abrir(f)}
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {painel && (
        <Painel titulo={emEdicao ? `Editar ${emEdicao.nome}` : 'Cadastrar fornecedor'} aoFechar={() => setPainel(null)}>
          <FormularioFornecedor fornecedor={emEdicao} aoSalvar={concluir} />
        </Painel>
      )}
    </Pagina>
  )
}
