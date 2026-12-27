using Loja.Api.Models.DTOs.Dashboard;

namespace Loja.Api.Repositories.Interfaces;

/// <summary>Somas para o dashboard. Vendas canceladas nunca entram.</summary>
public interface IDashboardRepository
{
    Task<List<VendasDoDia>> VendasPorDiaAsync(DateOnly de, DateOnly ate);
    Task<List<DespesasDoDia>> DespesasPorDiaAsync(DateOnly de, DateOnly ate);
    /// <summary>Da maior para a menor.</summary>
    Task<List<DespesaCategoriaDto>> DespesasPorCategoriaAsync(DateOnly de, DateOnly ate);
    /// <summary>Por quantidade de peças; no empate, por faturamento.</summary>
    Task<List<ProdutoVendidoDto>> MaisVendidosAsync(DateOnly de, DateOnly ate, int quantidade);
}
