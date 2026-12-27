using Loja.Api.Models.DTOs.Despesas;

namespace Loja.Api.Services.Interfaces;

public interface IDespesaService
{
    Task<DespesasPaginadas> ListarAsync(FiltroDespesas filtro);
    Task<DespesaDto> ObterAsync(int id);
    Task<DespesaDto> CriarAsync(SalvarDespesaRequest request, int usuarioId);
    Task<DespesaDto> AtualizarAsync(int id, SalvarDespesaRequest request);
    Task ExcluirAsync(int id);
}
