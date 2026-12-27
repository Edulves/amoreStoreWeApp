namespace Loja.Api.Models.Enums;

public enum SituacaoVenda
{
    Concluida,
    /// <summary>As peças voltaram ao estoque. A venda continua registrada, mas não conta nos resultados.</summary>
    Cancelada
}
