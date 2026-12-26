namespace Loja.Api.Models.Entities;

public class Cliente : ComEndereco
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;

    /// <summary>Nome em minúsculas e sem acentos, para pesquisar e ordenar.</summary>
    public string NomeBusca { get; set; } = string.Empty;

    /// <summary>11 dígitos, sem pontuação.</summary>
    public string? Cpf { get; set; }
    public string? Telefone { get; set; }
    public string? Email { get; set; }
    public DateOnly? DataNascimento { get; set; }
    public string? Observacoes { get; set; }
    public bool Ativo { get; set; } = true;
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
