using Loja.Api.Models.DTOs.Estoque;
using Loja.Api.Models.DTOs.Produtos;
using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface IEstoqueRepository
{
    /// <summary>Cada palavra da pesquisa precisa aparecer no nome, no tamanho, na cor, no SKU ou no código de barras.</summary>
    Task<(List<EstoqueDto> Itens, int Total)> ListarAsync(
        string[] palavras, FiltroEstoque estoque, bool somenteAtivas, int pagina, int tamanho);
    Task<EstoqueDto?> ObterAsync(int variacaoId);
    /// <summary>Itens de compra da variação, da compra mais antiga para a mais nova.</summary>
    Task<List<CompraItem>> ListarItensCompraAsync(int variacaoId);
    /// <summary>Peças de cada item de compra que estão em vendas não canceladas. Itens sem venda ficam de fora.</summary>
    Task<Dictionary<int, int>> VendidasPorItemAsync(List<int> compraItemIds);
    Task<(List<MovimentacaoDto> Itens, int Total)> ListarMovimentacoesAsync(int variacaoId, int pagina, int tamanho);
    void Movimentar(MovimentacaoEstoque movimentacao);
    Task SalvarAsync();
}
