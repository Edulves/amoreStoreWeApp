namespace Loja.Api.Models.Entities;

/// <summary>Campos de endereço comuns aos cadastros. Não vira tabela: as colunas ficam em cada cadastro.</summary>
public abstract class ComEndereco
{
    public string? Cep { get; set; }
    public string? Logradouro { get; set; }
    public string? Numero { get; set; }
    public string? Complemento { get; set; }
    public string? Bairro { get; set; }
    public string? Cidade { get; set; }
    public string? Uf { get; set; }
}
