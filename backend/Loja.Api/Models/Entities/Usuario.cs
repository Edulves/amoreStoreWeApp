using Loja.Api.Models.Enums;

namespace Loja.Api.Models.Entities;

public class Usuario
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string SenhaHash { get; set; } = string.Empty;
    public PerfilUsuario Perfil { get; set; } = PerfilUsuario.Vendedor;
    public bool Ativo { get; set; } = true;

    // Proteção contra força bruta
    public int TentativasFalhas { get; set; }
    public DateTime? BloqueadoAte { get; set; }

    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
    public DateTime? UltimoLoginEm { get; set; }

    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();

    /// <summary>E-mails são gravados e comparados sempre neste formato.</summary>
    public static string NormalizarEmail(string email) => email.Trim().ToLowerInvariant();
}
