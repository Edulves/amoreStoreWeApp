using Loja.Api.Models.DTOs.Dashboard;

namespace Loja.Api.Services.Interfaces;

public interface IDashboardService
{
    /// <param name="verResultados">Falso para o Vendedor: custo, lucros e despesas vão nulos.</param>
    Task<DashboardDto> ObterAsync(FiltroDashboard filtro, bool verResultados);
}
