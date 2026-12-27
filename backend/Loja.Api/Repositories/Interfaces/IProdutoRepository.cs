using Loja.Api.Models.DTOs.Produtos;
using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface IProdutoRepository
{
    /// <summary>Cada palavra da pesquisa precisa aparecer no nome, no código, no SKU ou no código de barras.</summary>
    Task<(List<ProdutoResumoDto> Itens, int Total)> ListarAsync(
        string[] palavras, int? categoriaId, FiltroEstoque estoque, int pagina, int tamanho);
    /// <summary>Traz categoria, fornecedor, variações e fotos (sem as imagens).</summary>
    Task<Produto?> ObterPorIdAsync(int id);
    /// <summary>Estoque de cada variação do produto e se ela já teve alguma movimentação.</summary>
    Task<Dictionary<int, (int Estoque, bool TemHistorico)>> ObterEstoquesAsync(int produtoId);
    Task<SugestoesGradeDto> SugestoesGradeAsync();
    Task<int> MaiorIdAsync();
    /// <param name="exceto">Id do próprio registro, ao alterar.</param>
    Task<bool> CodigoExisteAsync(string codigo, int? exceto);
    /// <summary>Dos SKUs informados, os que já são de outro produto.</summary>
    Task<List<string>> SkusDeOutrosAsync(List<string> skus, int? exceto);
    Task<List<string>> SkusComPrefixoAsync(string prefixo);
    Task<List<string>> CodigosBarrasDeOutrosAsync(List<string> codigos, int? exceto);
    Task AdicionarAsync(Produto produto);
    void RemoverVariacao(ProdutoVariacao variacao);
    Task AdicionarFotoAsync(ProdutoFoto foto);
    void RemoverFoto(ProdutoFoto foto);
    Task<FotoArquivo?> ObterFotoAsync(Guid id, bool miniatura);
    Task SalvarAsync();
}
