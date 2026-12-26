import { useState } from 'react'
import { FormularioCategoria } from '../components/categorias/FormularioCategoria'
import { ErroConsulta } from '../components/ErroConsulta'
import { Pagina } from '../components/Pagina'
import { Painel } from '../components/Painel'
import { useCategorias } from '../hooks/useCategorias'
import type { Categoria } from '../types/cadastros'
import '../components/Tabela.css'

export default function CategoriasPage() {
  const { data: categorias, isPending, error, refetch } = useCategorias()
  const [painel, setPainel] = useState<Categoria | 'nova' | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const emEdicao = painel === 'nova' || painel === null ? undefined : painel

  function abrir(novo: Categoria | 'nova') {
    setAviso(null)
    setPainel(novo)
  }

  function concluir(categoria: Categoria) {
    setPainel(null)
    setAviso(emEdicao ? `Alterações de ${categoria.nome} salvas.` : `Categoria ${categoria.nome} cadastrada.`)
  }

  return (
    <Pagina
      titulo="Categorias"
      descricao="Os grupos em que os produtos da loja são organizados."
      acao={
        <button type="button" className="botao" onClick={() => abrir('nova')}>
          Cadastrar categoria
        </button>
      }
    >
      {aviso && (
        <p className="aviso" role="status">
          {aviso}
        </p>
      )}
      {isPending && <p>Carregando categorias…</p>}
      {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar as categorias." tentarDeNovo={refetch} />}
      {categorias?.length === 0 && <p>Nenhuma categoria cadastrada ainda.</p>}

      {categorias && categorias.length > 0 && (
        <table className="tabela">
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">
                <span className="so-leitor">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {categorias.map((c) => (
              <tr key={c.id} className={c.ativo ? undefined : 'tabela__desativado'}>
                <td>
                  <span className="tabela__nome">{c.nome}</span>
                  {!c.ativo && <span className="tabela__situacao">Desativada</span>}
                </td>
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
      )}

      {painel && (
        <Painel titulo={emEdicao ? `Editar ${emEdicao.nome}` : 'Cadastrar categoria'} aoFechar={() => setPainel(null)}>
          <FormularioCategoria categoria={emEdicao} aoSalvar={concluir} />
        </Painel>
      )}
    </Pagina>
  )
}
