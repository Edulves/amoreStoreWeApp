using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.DTOs.Estoque;

namespace Loja.Api.Services.Interfaces;

public interface IEstoqueService
{
    Task<ResultadoPaginado<EstoqueDto>> ListarAsync(FiltroPecas filtro);
    Task<List<SaldoCompraDto>> ListarSaldosAsync(int variacaoId);
    Task<ResultadoPaginado<MovimentacaoDto>> ListarMovimentacoesAsync(int variacaoId, int pagina, int tamanho);
    /// <summary>Registra perda, defeito ou diferença de contagem e devolve o estoque atualizado.</summary>
    Task<EstoqueDto> AjustarAsync(AjusteEstoqueRequest request, int usuarioId);
}
