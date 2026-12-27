namespace Loja.Api.Models.Entities;

/// <summary>Reposição de peças. O estoque que a loja já tinha entra como uma compra sem fornecedor.</summary>
public class Compra
{
    public int Id { get; set; }
    public DateOnly Data { get; set; }
    public int? FornecedorId { get; set; }
    public Fornecedor? Fornecedor { get; set; }
    public string? Observacoes { get; set; }
    public int UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public List<CompraItem> Itens { get; set; } = [];
}

public class CompraItem
{
    public int Id { get; set; }
    public int CompraId { get; set; }
    public Compra Compra { get; set; } = null!;
    public int VariacaoId { get; set; }
    public ProdutoVariacao Variacao { get; set; } = null!;
    public int Quantidade { get; set; }

    /// <summary>Peças desta compra que ainda estão na loja. A soma das compras é o estoque da variação.</summary>
    public int QuantidadeRestante { get; set; }
    public decimal CustoUnitario { get; set; }

    /// <summary>Muda a cada gravação: impede que duas pessoas baixem a mesma peça ao mesmo tempo.</summary>
    public uint Versao { get; set; }
}
