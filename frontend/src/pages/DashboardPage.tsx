import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ContaDoLucro } from '../components/dashboard/ContaDoLucro'
import { DespesasPorCategoria } from '../components/dashboard/DespesasPorCategoria'
import { GraficoFaturamento } from '../components/dashboard/GraficoFaturamento'
import { MaisVendidos } from '../components/dashboard/MaisVendidos'
import { SeletorPeriodo } from '../components/dashboard/SeletorPeriodo'
import { ErroConsulta } from '../components/ErroConsulta'
import { Pagina } from '../components/Pagina'
import { useDashboard } from '../hooks/useDashboard'
import { useEmpresa } from '../hooks/useEmpresa'
import type { Dashboard } from '../types/dashboard'
import { contar, formatarData, formatarDinheiro } from '../utils/formatos'
import { calcularPeriodo, erroDoPeriodo, periodosProntos } from '../utils/periodos'
import '../components/Tabela.css'
import './Produtos.css'
import './Dashboard.css'

/** O período fica no endereço da página: ao voltar ou recarregar, a escolha continua. */
function usePeriodo() {
  const [parametros, setParametros] = useSearchParams()
  const datas = { de: parametros.get('de') ?? '', ate: parametros.get('ate') ?? '' }
  if (!erroDoPeriodo(datas)) return { pronto: null, periodo: datas, setParametros }

  const pronto = periodosProntos.find((p) => p.id === parametros.get('periodo'))?.id ?? 'mes'
  return { pronto, periodo: calcularPeriodo(pronto), setParametros }
}

export default function DashboardPage() {
  const { usuario } = useAuth()
  const { data: empresa } = useEmpresa()
  const { pronto, periodo, setParametros } = usePeriodo()
  const { data, isPending, isPlaceholderData, error, refetch } = useDashboard(periodo)
  const faltaCadastrarLoja = usuario?.perfil === 'Admin' && empresa?.nome === ''

  return (
    <Pagina
      titulo="Início"
      descricao={`Olá, ${usuario?.nome.split(' ')[0]}.`}
      acao={
        <Link className="botao" to="/vendas/nova">
          Registrar venda
        </Link>
      }
    >
      {faltaCadastrarLoja && (
        <p className="aviso">
          Falta preencher os <Link to="/empresa">dados da loja</Link>: a logo e a cidade aparecem no menu.
        </p>
      )}

      <SeletorPeriodo
        pronto={pronto}
        periodo={periodo}
        aoEscolherPronto={(id) => setParametros({ periodo: id }, { replace: true })}
        aoEscolherDatas={({ de, ate }) => setParametros({ de, ate }, { replace: true })}
      />

      {isPending && <p>Carregando resultados…</p>}
      {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar os resultados." tentarDeNovo={refetch} />}
      {data && !error && (
        <div className={isPlaceholderData ? 'resultados resultados--antigos' : 'resultados'} aria-busy={isPlaceholderData}>
          <Resultados dados={data} />
        </div>
      )}
    </Pagina>
  )
}

function Resultados({ dados }: { dados: Dashboard }) {
  const { custo, lucroBruto, despesas, lucroLiquido, despesasPorCategoria } = dados
  const verResultados = custo !== null && lucroBruto !== null && despesas !== null && lucroLiquido !== null
  const valor = verResultados ? lucroLiquido : dados.faturamento
  const datas =
    dados.de === dados.ate ? formatarData(dados.de) : `${formatarData(dados.de)} a ${formatarData(dados.ate)}`

  return (
    <>
      <section className={verResultados ? 'resumo resumo--com-conta' : 'resumo'}>
        <div role="status">
          <h2>{verResultados ? 'Lucro líquido' : 'Faturamento'}</h2>
          <p className={valor < 0 ? 'resumo__valor resumo__valor--prejuizo' : 'resumo__valor'}>
            {formatarDinheiro(valor)}
          </p>
          {valor < 0 && <p className="resumo__prejuizo">Prejuízo no período</p>}
          <p>{datas}</p>
          <p>
            {dados.vendas === 0
              ? 'Nenhuma venda registrada'
              : `${contar(dados.vendas, 'venda', 'vendas')}, ${contar(dados.pecas, 'peça', 'peças')}`}
          </p>
        </div>
        {verResultados && (
          <ContaDoLucro
            faturamento={dados.faturamento}
            custo={custo}
            lucroBruto={lucroBruto}
            despesas={despesas}
            lucroLiquido={lucroLiquido}
          />
        )}
      </section>

      {/* Um dia só seria uma coluna só: o número acima já diz tudo */}
      {dados.vendas > 0 && dados.evolucao.length > 1 && (
        <GraficoFaturamento key={`${dados.de}${dados.ate}`} pontos={dados.evolucao} agrupamento={dados.agrupamento} />
      )}

      <div className="resultados__listas">
        {dados.maisVendidos.length > 0 && <MaisVendidos produtos={dados.maisVendidos} />}
        {!!despesasPorCategoria?.length && <DespesasPorCategoria despesas={despesasPorCategoria} />}
      </div>
    </>
  )
}
