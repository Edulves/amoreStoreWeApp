using Loja.Api.Models.Enums;

namespace Loja.Api.Models.Entities;

/// <summary>Venda combinada fora do sistema e registrada pela equipe. Não é alterada nem excluída: só cancelada.</summary>
public class Venda
{
    public int Id { get; set; }
    public DateOnly Data { get; set; }
    public int? ClienteId { get; set; }
    public Cliente? Cliente { get; set; }
    public string? Observacoes { get; set; }
    public int UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public SituacaoVenda Situacao { get; set; } = SituacaoVenda.Concluida;
    public DateTime? CanceladaEm { get; set; }
    public int? CanceladaPorId { get; set; }
    public Usuario? CanceladaPor { get; set; }
    public string? MotivoCancelamento { get; set; }

    public List<VendaItem> Itens { get; set; } = [];
}

/// <summary>
/// Peças iguais que saíram da mesma compra. Os dois preços são cópias do dia da venda, por unidade: mudar o produto
/// depois não altera a venda. O custo não é copiado: é sempre o da compra, mesmo que ele seja corrigido depois.
/// </summary>
public class VendaItem
{
    public int Id { get; set; }
    public int VendaId { get; set; }
    public Venda Venda { get; set; } = null!;
    public int VariacaoId { get; set; }
    public ProdutoVariacao Variacao { get; set; } = null!;
    public int CompraItemId { get; set; }
    public CompraItem CompraItem { get; set; } = null!;
    public int Quantidade { get; set; }
    public decimal PrecoVenda { get; set; }
    public decimal PrecoFinal { get; set; }
}
