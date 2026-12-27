using System.ComponentModel.DataAnnotations;
using Loja.Api.Validation;

namespace Loja.Api.Models.DTOs.Produtos;

/// <summary>Linha da lista de produtos.</summary>
public record ProdutoResumoDto(
    int Id, string Codigo, string Nome, string Categoria, decimal PrecoVenda, int Estoque,
    Guid? CapaId, bool ExibirNoCatalogo, bool Ativo);

/// <summary>Produto completo. O fornecedor vai nulo para o Vendedor.</summary>
public record ProdutoDto(
    int Id, string Codigo, string Nome, string? Descricao, int CategoriaId, string Categoria,
    int? FornecedorId, string? Fornecedor, decimal PrecoVenda, bool ExibirNoCatalogo, bool Ativo,
    List<VariacaoDto> Variacoes, List<Guid> Fotos);

/// <param name="TemHistorico">Já entrou em alguma compra: pode ser desativada, mas não removida.</param>
public record VariacaoDto(
    int Id, string Tamanho, string Cor, string Sku, string? CodigoBarras, bool Ativo, int Estoque, bool TemHistorico);

/// <summary>Tamanhos e cores já usados, para sugerir no cadastro.</summary>
public record SugestoesGradeDto(List<string> Tamanhos, List<string> Cores);

/// <summary>Usado para criar e alterar. Os campos anuláveis obrigatórios fazem a ausência no JSON ser erro.</summary>
public record SalvarProdutoRequest
{
    /// <summary>Vazio ao criar gera um código; vazio ao alterar mantém o atual.</summary>
    [RegularExpression("^[A-Za-z0-9.-]{1,20}$", ErrorMessage = "Use até 20 letras sem acento, números, ponto ou hífen no código.")]
    public string? Codigo { get; init; }

    [Required(ErrorMessage = "Informe o nome do produto."), StringLength(120, ErrorMessage = "O nome deve ter no máximo 120 caracteres.")]
    public string Nome { get; init; } = string.Empty;

    [StringLength(1000, ErrorMessage = "A descrição deve ter no máximo 1000 caracteres.")]
    public string? Descricao { get; init; }

    [Required(ErrorMessage = "Escolha a categoria.")]
    public int? CategoriaId { get; init; }

    public int? FornecedorId { get; init; }

    [Required(ErrorMessage = "Informe o preço de venda."), Dinheiro(ErrorMessage = "O preço deve ser de R$ 0,01 a R$ 99.999,99.")]
    public decimal? PrecoVenda { get; init; }

    [Required(ErrorMessage = "Informe se o produto aparece no catálogo.")]
    public bool? ExibirNoCatalogo { get; init; }

    [Required(ErrorMessage = "Informe se o produto está ativo.")]
    public bool? Ativo { get; init; }

    [Required(ErrorMessage = "Informe os tamanhos e cores."), MinLength(1, ErrorMessage = "Inclua pelo menos um tamanho e uma cor."),
     MaxLength(200, ErrorMessage = "Um produto pode ter no máximo 200 combinações de tamanho e cor.")]
    public List<SalvarVariacaoRequest> Variacoes { get; init; } = [];
}

/// <param name="Id">Nulo para uma combinação nova.</param>
/// <param name="Sku">Vazio gera um SKU a partir do código, da cor e do tamanho.</param>
public record SalvarVariacaoRequest(
    int? Id,
    [Required(ErrorMessage = "Informe o tamanho."), StringLength(20, ErrorMessage = "O tamanho deve ter no máximo 20 caracteres.")] string Tamanho,
    [Required(ErrorMessage = "Informe a cor."), StringLength(40, ErrorMessage = "A cor deve ter no máximo 40 caracteres.")] string Cor,
    [RegularExpression("^[A-Za-z0-9.-]{1,40}$", ErrorMessage = "Use até 40 letras sem acento, números, ponto ou hífen no SKU.")] string? Sku,
    [StringLength(50, ErrorMessage = "O código de barras deve ter no máximo 50 caracteres.")] string? CodigoBarras,
    [Required(ErrorMessage = "Informe se a combinação está ativa.")] bool? Ativo);

public enum FiltroEstoque { Todos, ComEstoque, SemEstoque }

public record FiltroProdutos(
    [StringLength(120, ErrorMessage = "A pesquisa deve ter no máximo 120 caracteres.")] string? Busca = null,
    int? CategoriaId = null,
    FiltroEstoque Estoque = FiltroEstoque.Todos,
    [Range(1, 1_000_000, ErrorMessage = "Página inválida.")] int Pagina = 1,
    [Range(1, 100, ErrorMessage = "O tamanho da página deve ser de 1 a 100.")] int TamanhoPagina = 30);

public record FotoArquivo(byte[] Conteudo, string TipoConteudo);
