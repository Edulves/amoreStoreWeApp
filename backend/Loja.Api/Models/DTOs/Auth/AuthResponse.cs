namespace Loja.Api.Models.DTOs.Auth;

/// <summary>Resposta enviada ao front. O refresh token vai em cookie HttpOnly, não no corpo.</summary>
public record AuthResponse(string AccessToken, DateTime ExpiraEm, UsuarioDto Usuario);

/// <summary>Resultado interno do serviço: inclui o refresh token para o controller gravar no cookie.</summary>
public record AuthResultado(AuthResponse Resposta, string RefreshToken, DateTime RefreshExpiraEm);
