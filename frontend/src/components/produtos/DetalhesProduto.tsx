import { urlFoto, urlMiniatura } from '../../api/produtosApi'
import type { Produto } from '../../types/produtos'
import { formatarDinheiro } from '../../utils/formatos'

/** Consulta do produto, para quem não pode alterar (Vendedor). */
export function DetalhesProduto({ produto }: { produto: Produto }) {
  const variacoes = produto.variacoes.filter((v) => v.ativo || v.estoque > 0)

  return (
    <>
      {produto.fotos.length > 0 && (
        <section className="fotos" aria-label="Fotos">
          <ul className="fotos__lista">
            {produto.fotos.map((foto, i) => (
              <li key={foto}>
                <a href={urlFoto(foto)} target="_blank" rel="noreferrer">
                  <img src={urlMiniatura(foto)} alt={`Ampliar a foto ${i + 1} de ${produto.nome}`} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <dl className="detalhes">
        <dt>Preço de venda</dt>
        <dd>{formatarDinheiro(produto.precoVenda)}</dd>
        <dt>Categoria</dt>
        <dd>{produto.categoria}</dd>
        {produto.descricao && (
          <>
            <dt>Descrição</dt>
            <dd>{produto.descricao}</dd>
          </>
        )}
        {!produto.ativo && (
          <>
            <dt>Situação</dt>
            <dd>Desativado</dd>
          </>
        )}
      </dl>

      <table className="tabela">
        <thead>
          <tr>
            <th scope="col">Tamanho</th>
            <th scope="col">Cor</th>
            <th scope="col" className="tabela__opcional">
              SKU
            </th>
            <th scope="col" className="tabela__valor">
              Estoque
            </th>
          </tr>
        </thead>
        <tbody>
          {variacoes.map((v) => (
            <tr key={v.id} className={v.ativo ? undefined : 'tabela__desativado'}>
              <td>{v.tamanho}</td>
              <td>{v.cor}</td>
              <td className="tabela__opcional">{v.sku}</td>
              <td className="tabela__valor">{v.estoque}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
