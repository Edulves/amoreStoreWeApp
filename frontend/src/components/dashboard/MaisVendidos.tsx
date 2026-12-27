import { Link } from 'react-router-dom'
import { urlMiniatura } from '../../api/produtosApi'
import type { ProdutoVendido } from '../../types/dashboard'
import { formatarDinheiro } from '../../utils/formatos'

export function MaisVendidos({ produtos }: { produtos: ProdutoVendido[] }) {
  return (
    <section className="bloco">
      <h2>Mais vendidos</h2>
      <table className="tabela">
        <thead>
          <tr>
            <th scope="col">Produto</th>
            <th scope="col" className="tabela__valor">
              Peças
            </th>
            <th scope="col" className="tabela__valor">
              Faturamento
            </th>
          </tr>
        </thead>
        <tbody>
          {produtos.map((p) => (
            <tr key={p.id}>
              <td>
                <div className="produto-linha">
                  {p.capaId ? (
                    <img src={urlMiniatura(p.capaId)} alt="" loading="lazy" />
                  ) : (
                    <span className="produto-linha__sem-foto">Sem foto</span>
                  )}
                  <div>
                    <Link className="tabela__nome" to={`/produtos/${p.id}`}>
                      {p.nome}
                    </Link>
                    <span className="tabela__detalhe">{p.codigo}</span>
                  </div>
                </div>
              </td>
              <td className="tabela__valor">{p.pecas}</td>
              <td className="tabela__valor">{formatarDinheiro(p.faturamento)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
