import { useState, type KeyboardEvent } from 'react'
import type { Agrupamento, PontoEvolucao } from '../../types/dashboard'
import { contar, formatarData, formatarDinheiro } from '../../utils/formatos'

const nomes: Record<Agrupamento, string> = { Dia: 'dia', Semana: 'semana', Mes: 'mês' }
const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const MAXIMO_ROTULOS = 5 // cabem em um celular

const inteiro = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

/** Marcas do eixo em números redondos, do zero até cobrir o maior valor. */
function marcasDoEixo(maior: number): number[] {
  const bruto = Math.max(maior, 1) / 3
  const potencia = 10 ** Math.floor(Math.log10(bruto))
  const passo = [1, 2, 5, 10].map((n) => n * potencia).find((n) => n >= bruto)!
  return Array.from({ length: Math.ceil(maior / passo) + 1 }, (_, i) => i * passo)
}

function rotuloCurto(ponto: PontoEvolucao, agrupamento: Agrupamento): string {
  const [ano, mes, dia] = ponto.de.split('-')
  return agrupamento === 'Mes' ? `${meses[Number(mes) - 1]}/${ano.slice(2)}` : `${dia}/${mes}`
}

const rotuloCompleto = (p: PontoEvolucao) =>
  p.de === p.ate ? formatarData(p.de) : `${formatarData(p.de)} a ${formatarData(p.ate)}`

interface Props {
  pontos: PontoEvolucao[]
  agrupamento: Agrupamento
}

export function GraficoFaturamento({ pontos, agrupamento }: Props) {
  const [ativo, setAtivo] = useState<number | null>(null)
  const marcas = marcasDoEixo(Math.max(...pontos.map((p) => p.faturamento)))
  const topo = marcas[marcas.length - 1]
  const emMilhares = topo >= 10_000
  const passoRotulo = Math.ceil(pontos.length / MAXIMO_ROTULOS)
  const ponto = ativo === null ? undefined : pontos[ativo]
  const verResultados = pontos[0].lucroBruto !== null

  function aoTeclar(e: KeyboardEvent) {
    const ultimo = pontos.length - 1
    const destino = {
      ArrowRight: Math.min((ativo ?? -1) + 1, ultimo),
      ArrowLeft: Math.max((ativo ?? pontos.length) - 1, 0),
      Home: 0,
      End: ultimo,
      Escape: null,
    }[e.key]
    if (destino === undefined) return
    e.preventDefault()
    setAtivo(destino)
  }

  return (
    <section className="bloco">
      <h2>Faturamento por {nomes[agrupamento]}, em reais</h2>

      <div
        className="grafico"
        role="group"
        tabIndex={0}
        aria-label={`Gráfico do faturamento por ${nomes[agrupamento]}. Use as setas para percorrer.`}
        onKeyDown={aoTeclar}
        onBlur={() => setAtivo(null)}
        // No toque, levantar o dedo também conta como sair: a dica fica até tocar em outro lugar
        onPointerLeave={(e) => e.pointerType === 'mouse' && setAtivo(null)}
      >
        <div className="grafico__eixo" aria-hidden="true">
          {marcas.map((m) => (
            <span key={m} style={{ bottom: `${(m / topo) * 100}%` }}>
              {emMilhares && m > 0 ? `${inteiro.format(m / 1000)} mil` : inteiro.format(m)}
            </span>
          ))}
        </div>

        <div className="grafico__area">
          {marcas.map((m) => (
            <i key={m} className="grafico__linha" style={{ bottom: `${(m / topo) * 100}%` }} />
          ))}
          <div className="grafico__colunas" aria-hidden="true">
            {pontos.map((p, i) => (
              <div
                key={p.de}
                className={i === ativo ? 'grafico__coluna grafico__coluna--ativa' : 'grafico__coluna'}
                onPointerEnter={() => setAtivo(i)}
                onPointerDown={() => setAtivo(i)}
              >
                {p.faturamento > 0 && <i style={{ height: `${(p.faturamento / topo) * 100}%` }} />}
                {i % passoRotulo === 0 && <span>{rotuloCurto(p, agrupamento)}</span>}
              </div>
            ))}
          </div>

          <div aria-live="polite">
            {ponto && (
              <div
                className="grafico__dica"
                // Desliza de uma ponta à outra junto com a coluna, sem sair da área
                style={{
                  left: `${((ativo! + 0.5) / pontos.length) * 100}%`,
                  transform: `translateX(-${((ativo! + 0.5) / pontos.length) * 100}%)`,
                }}
              >
                <p>{rotuloCompleto(ponto)}</p>
                <p>
                  <strong>{formatarDinheiro(ponto.faturamento)}</strong> em {contar(ponto.vendas, 'venda', 'vendas')}
                </p>
                {verResultados && (
                  <>
                    <p>
                      <strong>{formatarDinheiro(ponto.lucroBruto!)}</strong> de lucro bruto
                    </p>
                    <p>
                      <strong>{formatarDinheiro(ponto.despesas!)}</strong> de despesas
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <details className="grafico__tabela">
        <summary>Ver em tabela</summary>
        <table className="tabela">
          <thead>
            <tr>
              <th scope="col">Período</th>
              <th scope="col" className="tabela__valor tabela__opcional">
                Vendas
              </th>
              {verResultados && (
                <>
                  <th scope="col" className="tabela__valor tabela__opcional">
                    Despesas
                  </th>
                  <th scope="col" className="tabela__valor tabela__opcional">
                    Lucro bruto
                  </th>
                </>
              )}
              <th scope="col" className="tabela__valor">
                Faturamento
              </th>
            </tr>
          </thead>
          <tbody>
            {pontos.map((p) => (
              <tr key={p.de}>
                <td>{rotuloCompleto(p)}</td>
                <td className="tabela__valor tabela__opcional">{p.vendas}</td>
                {verResultados && (
                  <>
                    <td className="tabela__valor tabela__opcional">{formatarDinheiro(p.despesas!)}</td>
                    <td className="tabela__valor tabela__opcional">{formatarDinheiro(p.lucroBruto!)}</td>
                  </>
                )}
                <td className="tabela__valor">{formatarDinheiro(p.faturamento)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}
