namespace Loja.Api.Models.Enums;

/// <summary>Motivo de uma entrada ou saída do estoque. As vendas entram na etapa 6.</summary>
public enum TipoMovimentacao
{
    Compra,
    /// <summary>Quantidade alterada ou item removido em uma compra já registrada.</summary>
    CorrecaoCompra,
    Perda,
    Defeito,
    /// <summary>Diferença encontrada ao contar as peças; pode ser para mais ou para menos.</summary>
    Contagem
}
