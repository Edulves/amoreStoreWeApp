namespace Loja.Api.Models.Entities;

public class Produto
{
    public int Id { get; set; }

    /// <summary>Código da peça na loja, em maiúsculas. Gerado quando não é informado.</summary>
    public string Codigo { get; set; } = string.Empty;
    public string Nome { get; set; } = string.Empty;

    /// <summary>Nome em minúsculas e sem acentos, para pesquisar e ordenar.</summary>
    public string NomeBusca { get; set; } = string.Empty;
    public string? Descricao { get; set; }

    public int CategoriaId { get; set; }
    public Categoria Categoria { get; set; } = null!;
    public int? FornecedorId { get; set; }
    public Fornecedor? Fornecedor { get; set; }

    /// <summary>Preço anunciado no catálogo, igual para todos os tamanhos e cores.</summary>
    public decimal PrecoVenda { get; set; }
    public bool ExibirNoCatalogo { get; set; }
    public bool Ativo { get; set; } = true;
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public List<ProdutoVariacao> Variacoes { get; set; } = [];
    public List<ProdutoFoto> Fotos { get; set; } = [];
}
