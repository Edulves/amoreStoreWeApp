using Loja.Api.Models.Enums;

namespace Loja.Api.Models.Entities;

/// <summary>Histórico do estoque. Só recebe linhas novas: nunca é alterado nem excluído.</summary>
public class MovimentacaoEstoque
{
    public int Id { get; set; }
    public int VariacaoId { get; set; }
    public ProdutoVariacao Variacao { get; set; } = null!;

    /// <summary>Nulo quando o item foi removido da compra depois.</summary>
    public int? CompraItemId { get; set; }
    public CompraItem? CompraItem { get; set; }

    /// <summary>Preenchido na venda e na devolução.</summary>
    public int? VendaId { get; set; }
    public Venda? Venda { get; set; }
    public TipoMovimentacao Tipo { get; set; }

    /// <summary>Positiva na entrada e negativa na saída.</summary>
    public int Quantidade { get; set; }
    public string? Motivo { get; set; }
    public int UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
