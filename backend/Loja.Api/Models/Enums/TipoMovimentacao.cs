namespace Loja.Api.Models.Enums;

/// <summary>Motivo de uma entrada ou saída do estoque.</summary>
public enum TipoMovimentacao
{
    Compra,
    /// <summary>Quantidade alterada ou item removido em uma compra já registrada.</summary>
    CorrecaoCompra,
    Perda,
    Defeito,
    /// <summary>Diferença encontrada ao contar as peças; pode ser para mais ou para menos.</summary>
    Contagem,
    Venda,
    /// <summary>Peça que voltou ao estoque pelo cancelamento de uma venda.</summary>
    Devolucao
}
