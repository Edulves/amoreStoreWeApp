using System.ComponentModel.DataAnnotations;
using Loja.Api.Models.Enums;
using Loja.Api.Validation;

namespace Loja.Api.Models.DTOs.Vendas;

/// <param name="Lucro">Nulo para o Vendedor.</param>
public record VendaResumoDto(
    int Id, DateOnly Data, string? Cliente, string RegistradaPor, SituacaoVenda Situacao, int Pecas, decimal Total, decimal? Lucro);

/// <param name="Desconto">Preço de venda menos preço final; negativo se a peça saiu por mais que o anunciado.</param>
/// <param name="Lucro">Nulo para o Vendedor.</param>
public record VendaDto(
    int Id, DateOnly Data, int? ClienteId, string? Cliente, string? Observacoes, string RegistradaPor, DateTime CriadoEm,
    SituacaoVenda Situacao, string? CanceladaPor, DateTime? CanceladaEm, string? MotivoCancelamento,
    decimal Total, decimal Desconto, decimal? Lucro, List<VendaItemDto> Itens);

/// <summary>Preços por unidade; o lucro é do item inteiro. Custo e lucro vão nulos para o Vendedor.</summary>
public record VendaItemDto(
    int Id, int VariacaoId, string Produto, string Codigo, string Tamanho, string Cor, string Sku,
    int CompraId, DateOnly DataCompra, int Quantidade, decimal PrecoVenda, decimal PrecoFinal,
    decimal? PrecoCusto, decimal? Lucro);

public record RegistrarVendaRequest
{
    [Required(ErrorMessage = "Informe a data da venda."), DataCompra(ErrorMessage = "A data da venda deve ser de 2000 até hoje.")]
    public DateOnly? Data { get; init; }

    public int? ClienteId { get; init; }

    [StringLength(500, ErrorMessage = "As observações devem ter no máximo 500 caracteres.")]
    public string? Observacoes { get; init; }

    [Required(ErrorMessage = "Inclua as peças da venda."), MinLength(1, ErrorMessage = "Inclua pelo menos uma peça na venda."),
     MaxLength(100, ErrorMessage = "Uma venda pode ter no máximo 100 itens.")]
    public List<RegistrarVendaItemRequest> Itens { get; init; } = [];
}

/// <param name="PrecoFinal">Quanto o cliente pagou por unidade. Zero é um brinde.</param>
/// <param name="CompraItemId">Compra de onde a peça sai primeiro. Vazio usa a mais antiga; o que faltar sai das outras.</param>
public record RegistrarVendaItemRequest(
    [Required(ErrorMessage = "Escolha a peça.")] int? VariacaoId,
    [Required(ErrorMessage = "Informe a quantidade."), Range(1, 100_000, ErrorMessage = "A quantidade deve ser de 1 a 100.000.")] int? Quantidade,
    [Required(ErrorMessage = "Informe o preço final."), Dinheiro(true, ErrorMessage = "O preço final deve ser de R$ 0,00 a R$ 99.999,99.")] decimal? PrecoFinal,
    int? CompraItemId);

public record CancelarVendaRequest
{
    [Required(ErrorMessage = "Informe o motivo do cancelamento."), StringLength(200, ErrorMessage = "O motivo deve ter no máximo 200 caracteres.")]
    public string Motivo { get; init; } = string.Empty;
}

public record FiltroVendas(
    DateOnly? De = null,
    DateOnly? Ate = null,
    SituacaoVenda? Situacao = null,
    [Range(1, 1_000_000, ErrorMessage = "Página inválida.")] int Pagina = 1,
    [Range(1, 100, ErrorMessage = "O tamanho da página deve ser de 1 a 100.")] int TamanhoPagina = 30);
