using System.ComponentModel.DataAnnotations;
using Loja.Api.Models.DTOs.Produtos;
using Loja.Api.Models.Enums;

namespace Loja.Api.Models.DTOs.Estoque;

/// <summary>Estoque de uma combinação de tamanho e cor. Ativo considera o produto e a combinação.</summary>
public record EstoqueDto(
    int VariacaoId, int ProdutoId, string Produto, string Codigo, string Tamanho, string Cor, string Sku,
    decimal PrecoVenda, int Estoque, bool Ativo);

/// <summary>Quanto resta da peça em cada compra, sem o custo: o Vendedor também consulta, ao registrar uma venda.</summary>
/// <param name="Vendidas">Peças em vendas não canceladas; só voltam ao estoque se a venda for cancelada.</param>
public record SaldoCompraDto(
    int CompraItemId, int CompraId, DateOnly Data, int Quantidade, int QuantidadeRestante, int Vendidas);

public record MovimentacaoDto(
    int Id, TipoMovimentacao Tipo, int Quantidade, string? Motivo, int? CompraId, int? VendaId, string Usuario, DateTime CriadoEm);

public record AjusteEstoqueRequest
{
    [Required(ErrorMessage = "Escolha a peça.")]
    public int? VariacaoId { get; init; }

    /// <summary>Perda, Defeito ou Contagem.</summary>
    [Required(ErrorMessage = "Escolha o tipo do ajuste.")]
    public TipoMovimentacao? Tipo { get; init; }

    /// <summary>Positiva para entrada (só na contagem) e negativa para saída.</summary>
    [Required(ErrorMessage = "Informe a quantidade."), Range(-100_000, 100_000, ErrorMessage = "A quantidade deve ser de até 100.000.")]
    public int? Quantidade { get; init; }

    /// <summary>Na saída, vazio usa as compras mais antigas. Na entrada, é obrigatório.</summary>
    public int? CompraItemId { get; init; }

    [Required(ErrorMessage = "Informe o motivo do ajuste."), StringLength(200, ErrorMessage = "O motivo deve ter no máximo 200 caracteres.")]
    public string Motivo { get; init; } = string.Empty;
}

public record FiltroPecas(
    [StringLength(120, ErrorMessage = "A pesquisa deve ter no máximo 120 caracteres.")] string? Busca = null,
    FiltroEstoque Estoque = FiltroEstoque.Todos,
    bool SomenteAtivas = false,
    [Range(1, 1_000_000, ErrorMessage = "Página inválida.")] int Pagina = 1,
    [Range(1, 100, ErrorMessage = "O tamanho da página deve ser de 1 a 100.")] int TamanhoPagina = 30);
