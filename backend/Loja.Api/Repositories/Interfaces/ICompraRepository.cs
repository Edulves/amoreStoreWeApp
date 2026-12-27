using Loja.Api.Models.DTOs.Compras;
using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface ICompraRepository
{
    Task<(List<CompraResumoDto> Itens, int Total)> ListarAsync(int? fornecedorId, int pagina, int tamanho);
    /// <summary>Traz fornecedor, usuário e itens com a peça.</summary>
    Task<Compra?> ObterPorIdAsync(int id);
    /// <summary>Dos ids informados, os de variações ativas de produtos ativos.</summary>
    Task<List<int>> VariacoesAtivasAsync(List<int> ids);
    /// <summary>Se o item aparece em alguma venda, mesmo cancelada.</summary>
    Task<bool> ItemTeveVendaAsync(int itemId);
    Task AdicionarAsync(Compra compra);
    void RemoverItem(CompraItem item);
    Task SalvarAsync();
}
