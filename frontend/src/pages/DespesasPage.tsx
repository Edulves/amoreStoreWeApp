import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Campo, CampoSelecao } from '../components/Campo'
import { ExcluirDespesa } from '../components/despesas/ExcluirDespesa'
import { FormularioDespesa } from '../components/despesas/FormularioDespesa'
import { ErroConsulta } from '../components/ErroConsulta'
import { Pagina } from '../components/Pagina'
import { Paginacao } from '../components/Paginacao'
import { Painel } from '../components/Painel'
import { useCategorias } from '../hooks/useCategorias'
import { useDespesas } from '../hooks/useDespesas'
import type { Despesa, FiltroDespesas } from '../types/despesas'
import { contar, formatarData, formatarDinheiro, hoje } from '../utils/formatos'
import '../components/Tabela.css'

export default function DespesasPage() {
  const [filtro, setFiltro] = useState<FiltroDespesas>({ pagina: 1 })
  const { data, isPending, error, refetch } = useDespesas(filtro)
  const { data: categorias } = useCategorias('despesa')
  const [painel, setPainel] = useState<Despesa | 'nova' | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const emEdicao = painel === 'nova' || painel === null ? undefined : painel
  const filtrar = (mudanca: Partial<FiltroDespesas>) => setFiltro((f) => ({ ...f, ...mudanca, pagina: 1 }))
  const filtrando = !!(filtro.de || filtro.ate || filtro.categoriaId)

  function abrir(nova: Despesa | 'nova') {
    setAviso(null)
    setPainel(nova)
  }

  function concluir(d: Despesa) {
    setPainel(null)
    setAviso(
      emEdicao ? `Alterações de ${d.descricao} salvas.` : `${d.descricao} registrada: ${formatarDinheiro(d.valor)}.`,
    )
  }

  function concluirExclusao(d: Despesa) {
    setPainel(null)
    setAviso(`${d.descricao} excluída.`)
    filtrar({}) // volta à primeira página: a atual pode ter ficado vazia
  }

  return (
    <Pagina
      titulo="Despesas"
      descricao="Gastos da loja, fora as peças para revenda, que ficam em Compras."
      acao={
        <div className="formulario__acoes">
          <Link className="botao botao--secundario" to="/despesas/categorias">
            Categorias
          </Link>
          <button type="button" className="botao" onClick={() => abrir('nova')}>
            Registrar despesa
          </button>
        </div>
      }
    >
      {aviso && (
        <p className="aviso" role="status">
          {aviso}
        </p>
      )}

      <div className="filtros filtros--periodo">
        <Campo
          rotulo="De"
          type="date"
          max={filtro.ate ?? hoje()}
          value={filtro.de ?? ''}
          onChange={(e) => filtrar({ de: e.target.value || undefined })}
        />
        <Campo
          rotulo="Até"
          type="date"
          min={filtro.de}
          max={hoje()}
          value={filtro.ate ?? ''}
          onChange={(e) => filtrar({ ate: e.target.value || undefined })}
        />
        <CampoSelecao
          rotulo="Categoria"
          value={filtro.categoriaId ?? ''}
          onChange={(e) => filtrar({ categoriaId: Number(e.target.value) || undefined })}
        >
          <option value="">Todas</option>
          {categorias?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </CampoSelecao>
      </div>

      {isPending && <p>Carregando despesas…</p>}
      {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar as despesas." tentarDeNovo={refetch} />}
      {data?.total === 0 && (
        <p role="status">{filtrando ? 'Nenhuma despesa encontrada.' : 'Nenhuma despesa registrada ainda.'}</p>
      )}

      {data && data.total > 0 && (
        <>
          <p role="status">
            {contar(data.total, 'despesa', 'despesas')}, no total de <strong>{formatarDinheiro(data.valorTotal)}</strong>
          </p>
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Despesa</th>
                <th scope="col" className="tabela__opcional">
                  Registrada por
                </th>
                <th scope="col" className="tabela__valor">
                  Valor
                </th>
                <th scope="col">
                  <span className="so-leitor">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.itens.map((d) => (
                <tr key={d.id}>
                  <td>
                    <span className="tabela__nome">{d.descricao}</span>
                    <span className="tabela__detalhe">
                      {formatarData(d.data)}, {d.categoria}
                    </span>
                  </td>
                  <td className="tabela__opcional">{d.registradaPor}</td>
                  <td className="tabela__valor">{formatarDinheiro(d.valor)}</td>
                  <td>
                    <button
                      type="button"
                      className="botao botao--texto"
                      aria-label={`Editar ${d.descricao}`}
                      onClick={() => abrir(d)}
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Paginacao
            dados={data}
            nomes={['despesa', 'despesas']}
            aoMudar={(pagina) => setFiltro((f) => ({ ...f, pagina }))}
          />
        </>
      )}

      {painel && (
        <Painel titulo={emEdicao ? 'Editar despesa' : 'Registrar despesa'} aoFechar={() => setPainel(null)}>
          <FormularioDespesa despesa={emEdicao} aoSalvar={concluir} />
          {emEdicao && <ExcluirDespesa despesa={emEdicao} aoExcluir={() => concluirExclusao(emEdicao)} />}
        </Painel>
      )}
    </Pagina>
  )
}
