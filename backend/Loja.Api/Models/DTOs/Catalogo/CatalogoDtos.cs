using System.ComponentModel.DataAnnotations;

namespace Loja.Api.Models.DTOs.Catalogo;

// Tudo aqui é público: nunca incluir custo, fornecedor, quantidade em estoque, SKU ou dados de clientes.

public record CatalogoLojaDto(string Nome, string? Cidade, string? Uf, string? LogoUrl, string? WhatsApp);

public record CatalogoItemDto(string Codigo, string Nome, decimal Preco, Guid? CapaId);

/// <summary>Só as combinações com peças em estoque.</summary>
public record CatalogoProdutoDto(
    string Codigo, string Nome, string? Descricao, string Categoria, decimal Preco,
    List<Guid> Fotos, List<CatalogoCombinacaoDto> Combinacoes);

public record CatalogoCombinacaoDto(string Tamanho, string Cor);

public record CatalogoCategoriaDto(int Id, string Nome);

/// <summary>Opções de filtro que têm pelo menos uma peça disponível.</summary>
public record CatalogoFiltrosDto(List<CatalogoCategoriaDto> Categorias, List<string> Tamanhos, List<string> Cores);

public record FiltroCatalogo(
    [StringLength(120, ErrorMessage = "A pesquisa deve ter no máximo 120 caracteres.")] string? Busca = null,
    int? CategoriaId = null,
    [StringLength(20, ErrorMessage = "Tamanho inválido.")] string? Tamanho = null,
    [StringLength(40, ErrorMessage = "Cor inválida.")] string? Cor = null,
    [Range(1, 1_000_000, ErrorMessage = "Página inválida.")] int Pagina = 1);
