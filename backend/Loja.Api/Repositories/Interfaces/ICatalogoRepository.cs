using Loja.Api.Models.DTOs.Catalogo;

namespace Loja.Api.Repositories.Interfaces;

/// <summary>Só enxerga produtos ativos, marcados para o catálogo e com alguma combinação ativa em estoque.</summary>
public interface ICatalogoRepository
{
    /// <param name="tamanho">Já no formato de busca, assim como <paramref name="cor"/>. Os dois precisam ser da mesma peça.</param>
    Task<(List<CatalogoItemDto> Itens, int Total)> ListarAsync(
        string[] palavras, int? categoriaId, string? tamanho, string? cor, int pagina, int tamanhoPagina);
    Task<CatalogoProdutoDto?> ObterAsync(string codigo);
    Task<List<CatalogoCategoriaDto>> ListarCategoriasAsync();
    Task<List<CatalogoCombinacaoDto>> ListarCombinacoesAsync();
}
