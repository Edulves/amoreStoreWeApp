using Loja.Api.Exceptions;
using Loja.Api.Models.DTOs.Dashboard;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;

namespace Loja.Api.Services;

public class DashboardService(IDashboardRepository dashboard) : IDashboardService
{
    public const int MaximoAnos = 5;
    private const int MaisVendidos = 5;

    // Limites para o gráfico ter poucas colunas, que caibam em um celular
    private const int MaximoDias = 45;
    private const int MaximoDiasPorSemana = 200;

    public async Task<DashboardDto> ObterAsync(FiltroDashboard filtro, bool verResultados)
    {
        var (de, ate) = (filtro.De!.Value, filtro.Ate!.Value);
        if (de > ate) throw new RegraNegocioException("O início do período deve ser antes do fim.");
        if (ate >= de.AddYears(MaximoAnos))
            throw new RegraNegocioException($"Escolha um período de até {MaximoAnos} anos.");

        var vendas = await dashboard.VendasPorDiaAsync(de, ate);
        var despesas = verResultados ? await dashboard.DespesasPorDiaAsync(de, ate) : [];
        var categorias = verResultados ? await dashboard.DespesasPorCategoriaAsync(de, ate) : null;
        var maisVendidos = await dashboard.MaisVendidosAsync(de, ate, MaisVendidos);

        var faturamento = vendas.Sum(v => v.Faturamento);
        var custo = vendas.Sum(v => v.Custo);
        var gasto = despesas.Sum(d => d.Valor);
        var agrupamento = Agrupar(de, ate);

        return new DashboardDto(
            de, ate, vendas.Sum(v => v.Vendas), vendas.Sum(v => v.Pecas), faturamento,
            verResultados ? custo : null,
            verResultados ? faturamento - custo : null,
            verResultados ? gasto : null,
            verResultados ? faturamento - custo - gasto : null,
            agrupamento, MontarEvolucao(de, ate, agrupamento, vendas, despesas, verResultados), maisVendidos, categorias);
    }

    private static AgrupamentoPeriodo Agrupar(DateOnly de, DateOnly ate) => (ate.DayNumber - de.DayNumber + 1) switch
    {
        <= MaximoDias => AgrupamentoPeriodo.Dia,
        <= MaximoDiasPorSemana => AgrupamentoPeriodo.Semana,
        _ => AgrupamentoPeriodo.Mes
    };

    /// <summary>Inclui os intervalos sem movimento, com zero: um dia parado também é informação.</summary>
    private static List<PontoEvolucaoDto> MontarEvolucao(
        DateOnly de, DateOnly ate, AgrupamentoPeriodo agrupamento,
        List<VendasDoDia> vendas, List<DespesasDoDia> despesas, bool verResultados)
    {
        var vendasPorInicio = vendas.ToLookup(v => Inicio(v.Data, agrupamento));
        var despesasPorInicio = despesas.ToLookup(d => Inicio(d.Data, agrupamento));
        var pontos = new List<PontoEvolucaoDto>();

        for (var inicio = Inicio(de, agrupamento); inicio <= ate; inicio = Proximo(inicio, agrupamento))
        {
            var fim = Proximo(inicio, agrupamento).AddDays(-1);
            var doPonto = vendasPorInicio[inicio].ToList();
            pontos.Add(new PontoEvolucaoDto(
                inicio < de ? de : inicio,
                fim > ate ? ate : fim,
                doPonto.Sum(v => v.Vendas),
                doPonto.Sum(v => v.Faturamento),
                verResultados ? doPonto.Sum(v => v.Faturamento - v.Custo) : null,
                verResultados ? despesasPorInicio[inicio].Sum(d => d.Valor) : null));
        }
        return pontos;
    }

    private static DateOnly Inicio(DateOnly data, AgrupamentoPeriodo agrupamento) => agrupamento switch
    {
        AgrupamentoPeriodo.Semana => data.AddDays(-(((int)data.DayOfWeek + 6) % 7)), // segunda-feira
        AgrupamentoPeriodo.Mes => new DateOnly(data.Year, data.Month, 1),
        _ => data
    };

    private static DateOnly Proximo(DateOnly inicio, AgrupamentoPeriodo agrupamento) => agrupamento switch
    {
        AgrupamentoPeriodo.Semana => inicio.AddDays(7),
        AgrupamentoPeriodo.Mes => inicio.AddMonths(1),
        _ => inicio.AddDays(1)
    };
}
