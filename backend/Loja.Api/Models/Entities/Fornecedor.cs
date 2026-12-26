namespace Loja.Api.Models.Entities;

public class Fornecedor : ComEndereco
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;

    /// <summary>Nome em minúsculas e sem acentos, para ordenar a lista.</summary>
    public string NomeBusca { get; set; } = string.Empty;
    public string? RazaoSocial { get; set; }

    /// <summary>14 caracteres, sem pontuação (numérico ou alfanumérico).</summary>
    public string? Cnpj { get; set; }

    /// <summary>Pessoa que atende a loja.</summary>
    public string? Contato { get; set; }
    public string? Telefone { get; set; }
    public string? Email { get; set; }
    public string? Observacoes { get; set; }
    public bool Ativo { get; set; } = true;
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
