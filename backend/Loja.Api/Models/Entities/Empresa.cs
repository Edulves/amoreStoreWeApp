namespace Loja.Api.Models.Entities;

/// <summary>Dados da loja. O sistema atende uma única loja, então a tabela tem no máximo uma linha.</summary>
public class Empresa
{
    public const int IdUnico = 1;

    public int Id { get; set; } = IdUnico;
    public string Nome { get; set; } = string.Empty;
    public string? RazaoSocial { get; set; }

    /// <summary>14 caracteres, sem pontuação. Pode ter letras (formato alfanumérico, em vigor desde julho/2026).</summary>
    public string? Cnpj { get; set; }
    public string? InscricaoEstadual { get; set; }
    public string? Telefone { get; set; }
    public string? Email { get; set; }

    /// <summary>Número que atende os clientes do catálogo: DDD e número, só dígitos. É público.</summary>
    public string? WhatsApp { get; set; }

    public string? Cep { get; set; }
    public string? Logradouro { get; set; }
    public string? Numero { get; set; }
    public string? Complemento { get; set; }
    public string? Bairro { get; set; }
    public string? Cidade { get; set; }
    public string? Uf { get; set; }

    /// <summary>Nulo quando não há logo. Também serve de versão na URL, para o navegador trocar a imagem em cache.</summary>
    public DateTime? LogoAtualizadaEm { get; set; }
}
