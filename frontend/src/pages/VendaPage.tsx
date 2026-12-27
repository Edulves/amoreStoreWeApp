import { useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ErroConsulta } from '../components/ErroConsulta'
import { Pagina } from '../components/Pagina'
import { Painel } from '../components/Painel'
import { CancelarVenda } from '../components/vendas/CancelarVenda'
import { FormularioVenda } from '../components/vendas/FormularioVenda'
import { useVenda } from '../hooks/useVendas'
import type { Venda } from '../types/vendas'
import { contar, formatarData, formatarDataHora, formatarDinheiro } from '../utils/formatos'
import '../components/Tabela.css'
import './Vendas.css'

export default function VendaPage() {
  const { id } = useParams()
  return id ? <VendaRegistrada key={id} id={Number(id)} /> : <VendaNova />
}

function VendaNova() {
  return (
    <Pagina titulo="Registrar venda" descricao="O preço final é quanto o cliente pagou por unidade.">
      <FormularioVenda />
    </Pagina>
  )
}

function VendaRegistrada({ id }: { id: number }) {
  const { usuario } = useAuth()
  const { data: venda, error, refetch } = useVenda(id)
  const [cancelando, setCancelando] = useState(false)
  const aviso = (useLocation().state as { aviso?: string } | null)?.aviso
  const podeCancelar = usuario?.perfil !== 'Vendedor' && venda?.situacao === 'Concluida'

  return (
    <Pagina
      titulo={`Venda ${id || ''}`}
      descricao={venda && `Registrada por ${venda.registradaPor} em ${formatarDataHora(venda.criadoEm)}.`}
      acao={
        podeCancelar && (
          <button type="button" className="botao botao--secundario" onClick={() => setCancelando(true)}>
            Cancelar venda
          </button>
        )
      }
    >
      {venda?.situacao === 'Cancelada' ? (
        <p className="aviso aviso--erro" role="status">
          Cancelada por {venda.canceladaPor} em {formatarDataHora(venda.canceladaEm!)}. Motivo:{' '}
          {venda.motivoCancelamento}. As peças voltaram ao estoque.
        </p>
      ) : (
        aviso && (
          <p className="aviso" role="status">
            {aviso}
          </p>
        )
      )}

      {venda ? (
        <DetalhesVenda venda={venda} />
      ) : error ? (
        <ErroConsulta erro={error} mensagem="Não foi possível carregar a venda." tentarDeNovo={refetch} />
      ) : (
        <p>Carregando venda…</p>
      )}

      {cancelando && venda && (
        <Painel titulo={`Cancelar venda ${venda.id}`} aoFechar={() => setCancelando(false)}>
          <CancelarVenda venda={venda} aoCancelar={() => setCancelando(false)} />
        </Painel>
      )}
    </Pagina>
  )
}

function DetalhesVenda({ venda }: { venda: Venda }) {
  const verLucro = venda.lucro !== null // o Vendedor não recebe custo nem lucro
  const pecas = venda.itens.reduce((soma, i) => soma + i.quantidade, 0)

  return (
    <>
      <dl className="detalhes">
        <dt>Data</dt>
        <dd>{formatarData(venda.data)}</dd>
        <dt>Cliente</dt>
        <dd>{venda.cliente ?? 'Não informado'}</dd>
        {venda.desconto !== 0 && (
          <>
            <dt>{venda.desconto > 0 ? 'Desconto' : 'Acréscimo'}</dt>
            <dd>{formatarDinheiro(Math.abs(venda.desconto))}</dd>
          </>
        )}
        {venda.observacoes && (
          <>
            <dt>Observações</dt>
            <dd>{venda.observacoes}</dd>
          </>
        )}
      </dl>

      <table className="tabela tabela--campos tabela--detalhe-venda">
        <thead>
          <tr>
            <th scope="col">Peça</th>
            <th scope="col" className="tabela__valor">
              Quantidade
            </th>
            <th scope="col" className="tabela__valor">
              Preço final
            </th>
            {verLucro && (
              <th scope="col" className="tabela__valor">
                Lucro
              </th>
            )}
            <th scope="col" className="tabela__valor">
              Subtotal
            </th>
          </tr>
        </thead>
        <tbody>
          {venda.itens.map((i) => (
            <tr key={i.id}>
              <td className="tabela__linha-toda">
                <span className="tabela__nome">{i.produto}</span>
                <span className="tabela__detalhe">
                  {i.tamanho} / {i.cor}, {i.sku}
                </span>
                <span className="tabela__detalhe">
                  Compra {i.compraId}, de {formatarData(i.dataCompra)}
                  {i.precoCusto !== null && `, custo ${formatarDinheiro(i.precoCusto)}`}
                </span>
              </td>
              <td data-rotulo="Quantidade" className="tabela__valor">
                {i.quantidade}
              </td>
              <td data-rotulo="Preço final" className="tabela__valor">
                {formatarDinheiro(i.precoFinal)}
                {i.precoFinal !== i.precoVenda && (
                  <span className="tabela__detalhe">de {formatarDinheiro(i.precoVenda)}</span>
                )}
              </td>
              {verLucro && (
                <td data-rotulo="Lucro" className="tabela__valor">
                  {formatarDinheiro(i.lucro!)}
                </td>
              )}
              <td data-rotulo="Subtotal" className="tabela__valor">
                {formatarDinheiro(i.quantidade * i.precoFinal)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td>Total</td>
            <td className="tabela__valor">{contar(pecas, 'peça', 'peças')}</td>
            <td className="tabela__opcional" />
            {verLucro && (
              <td data-rotulo="Lucro" className="tabela__valor">
                {formatarDinheiro(venda.lucro!)}
              </td>
            )}
            <td data-rotulo="Valor da venda" className="tabela__valor">
              {formatarDinheiro(venda.total)}
            </td>
          </tr>
        </tfoot>
      </table>
    </>
  )
}
