namespace Loja.Api.Models.Entities;

/// <summary>
/// Gasto da loja que não é compra de peças: o custo das peças já entra no lucro pelas compras.
/// Pode ser corrigida e excluída, porque nenhum outro registro depende dela.
/// </summary>
public class Despesa
{
    public int Id { get; set; }
    public DateOnly Data { get; set; }
    public string Descricao { get; set; } = string.Empty;
    public decimal Valor { get; set; }
    public int CategoriaId { get; set; }
    public CategoriaDespesa Categoria { get; set; } = null!;
    public int UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}

/// <summary>Transporte, embalagem, aluguel etc. Separada das categorias de produtos.</summary>
public class CategoriaDespesa
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;

    /// <summary>Nome em minúsculas e sem acentos, para não repetir a mesma categoria.</summary>
    public string NomeBusca { get; set; } = string.Empty;
    public bool Ativo { get; set; } = true;
}
