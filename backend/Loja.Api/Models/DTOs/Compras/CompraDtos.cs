using System.ComponentModel.DataAnnotations;
using Loja.Api.Validation;

namespace Loja.Api.Models.DTOs.Compras;

/// <summary>Linha da lista de compras. Contém custo: só para Admin e Gerente.</summary>
public record CompraResumoDto(int Id, DateOnly Data, string? Fornecedor, int Pecas, int Restantes, decimal Total);

public record CompraDto(
    int Id, DateOnly Data, int? FornecedorId, string? Fornecedor, string? Observacoes,
    string RegistradaPor, DateTime CriadoEm, List<CompraItemDto> Itens);

public record CompraItemDto(
    int Id, int VariacaoId, string Produto, string Codigo, string Tamanho, string Cor, string Sku,
    int Quantidade, int QuantidadeRestante, decimal CustoUnitario);

public record SalvarCompraRequest
{
    [Required(ErrorMessage = "Informe a data da compra."), DataCompra]
    public DateOnly? Data { get; init; }

    public int? FornecedorId { get; init; }

    [StringLength(500, ErrorMessage = "As observações devem ter no máximo 500 caracteres.")]
    public string? Observacoes { get; init; }

    [Required(ErrorMessage = "Inclua as peças da compra."), MinLength(1, ErrorMessage = "Inclua pelo menos uma peça na compra."),
     MaxLength(500, ErrorMessage = "Uma compra pode ter no máximo 500 itens.")]
    public List<SalvarCompraItemRequest> Itens { get; init; } = [];
}

/// <param name="Id">Nulo para um item novo. Um item existente não pode trocar de peça.</param>
public record SalvarCompraItemRequest(
    int? Id,
    [Required(ErrorMessage = "Escolha a peça.")] int? VariacaoId,
    [Required(ErrorMessage = "Informe a quantidade."), Range(1, 100_000, ErrorMessage = "A quantidade deve ser de 1 a 100.000.")] int? Quantidade,
    [Required(ErrorMessage = "Informe o custo de cada peça."), Dinheiro(true, ErrorMessage = "O custo deve ser de R$ 0,00 a R$ 99.999,99.")] decimal? CustoUnitario);

public record FiltroCompras(
    int? FornecedorId = null,
    [Range(1, 1_000_000, ErrorMessage = "Página inválida.")] int Pagina = 1,
    [Range(1, 100, ErrorMessage = "O tamanho da página deve ser de 1 a 100.")] int TamanhoPagina = 30);
