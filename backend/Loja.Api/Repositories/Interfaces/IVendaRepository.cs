using Loja.Api.Models.DTOs.Vendas;
using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface IVendaRepository
{
    /// <summary>Da mais recente para a mais antiga, com o lucro.</summary>
    Task<(List<VendaResumoDto> Itens, int Total)> ListarAsync(FiltroVendas filtro);
    /// <summary>Traz cliente, usuários e itens com a peça e a compra de origem.</summary>
    Task<Venda?> ObterPorIdAsync(int id);
    /// <summary>Preço de venda atual das variações informadas; só as ativas, de produtos ativos.</summary>
    Task<Dictionary<int, decimal>> PrecosAsync(List<int> variacaoIds);
    Task AdicionarAsync(Venda venda);
    Task SalvarAsync();
}
