using Loja.Api.Models.DTOs.Compras;
using Loja.Api.Models.DTOs.Comum;

namespace Loja.Api.Services.Interfaces;

public interface ICompraService
{
    Task<ResultadoPaginado<CompraResumoDto>> ListarAsync(FiltroCompras filtro);
    Task<CompraDto> ObterAsync(int id);
    /// <summary>Registra a compra e dá entrada das peças no estoque.</summary>
    Task<CompraDto> CriarAsync(SalvarCompraRequest request, int usuarioId);
    /// <summary>Corrige a compra. A quantidade não pode ficar menor do que o que já saiu do estoque.</summary>
    Task<CompraDto> AtualizarAsync(int id, SalvarCompraRequest request, int usuarioId);
}
