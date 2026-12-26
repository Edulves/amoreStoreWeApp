namespace Loja.Api.Models.Entities;

public class RefreshToken
{
    public int Id { get; set; }
    public int UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;

    /// <summary>SHA-256 do token. O valor original só existe no cookie do cliente.</summary>
    public string TokenHash { get; set; } = string.Empty;

    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
    public DateTime ExpiraEm { get; set; }
    public DateTime? RevogadoEm { get; set; }

    public bool Ativo => RevogadoEm is null && DateTime.UtcNow < ExpiraEm;
}
