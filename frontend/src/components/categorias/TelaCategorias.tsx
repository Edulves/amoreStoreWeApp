import { useState, type ReactNode } from 'react'
import { useCategorias } from '../../hooks/useCategorias'
import type { Categoria, TipoCategoria } from '../../types/cadastros'
import { ErroConsulta } from '../ErroConsulta'
import { Pagina } from '../Pagina'
import { Painel } from '../Painel'
import { FormularioCategoria } from './FormularioCategoria'
import '../Tabela.css'

interface Props {
  tipo: TipoCategoria
  titulo: string
  descricao: string
  /** Mostrado antes da lista. */
  children?: ReactNode
}

/** Tela de categorias, igual para produtos e despesas. */
export function TelaCategorias({ tipo, titulo, descricao, children }: Props) {
  const { data: categorias, isPending, error, refetch } = useCategorias(tipo)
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
      titulo={titulo}
      descricao={descricao}
      acao={
        <button type="button" className="botao" onClick={() => abrir('nova')}>
          Cadastrar categoria
        </button>
      }
    >
      {children}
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
          <FormularioCategoria tipo={tipo} categoria={emEdicao} aoSalvar={concluir} />
        </Painel>
      )}
    </Pagina>
  )
}
