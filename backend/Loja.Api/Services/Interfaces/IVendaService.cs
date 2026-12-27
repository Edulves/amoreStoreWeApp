using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.DTOs.Vendas;

namespace Loja.Api.Services.Interfaces;

/// <summary>O parâmetro verCusto é falso para o Vendedor: custo e lucro são assunto da gerência.</summary>
public interface IVendaService
{
    Task<ResultadoPaginado<VendaResumoDto>> ListarAsync(FiltroVendas filtro, bool verCusto);
    Task<VendaDto> ObterAsync(int id, bool verCusto);
    Task<VendaDto> RegistrarAsync(RegistrarVendaRequest request, int usuarioId, bool verCusto);
    Task<VendaDto> CancelarAsync(int id, CancelarVendaRequest request, int usuarioId, bool verCusto);
}
