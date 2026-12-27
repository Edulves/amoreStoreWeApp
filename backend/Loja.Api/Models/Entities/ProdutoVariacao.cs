using Loja.Api.Extensions;

namespace Loja.Api.Models.Entities;

/// <summary>
/// Um tamanho e uma cor do produto. O estoque não é gravado aqui: é a soma do que resta nas compras,
/// para nunca haver dois números diferentes.
/// </summary>
public class ProdutoVariacao
{
    public int Id { get; set; }
    public int ProdutoId { get; set; }
    public Produto Produto { get; set; } = null!;
    public string Tamanho { get; set; } = string.Empty;
    public string Cor { get; set; } = string.Empty;

    /// <summary>Tamanho e cor sem acentos e maiúsculas: impede "Preto" e "preto" no mesmo produto.</summary>
    public string Chave { get; set; } = string.Empty;
    public string Sku { get; set; } = string.Empty;
    public string? CodigoBarras { get; set; }
    public bool Ativo { get; set; } = true;

    public List<CompraItem> ItensCompra { get; set; } = [];

    public static string MontarChave(string tamanho, string cor) => $"{tamanho.ParaBusca()}|{cor.ParaBusca()}";
}
