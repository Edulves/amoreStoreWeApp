using Loja.Api.Models.DTOs.Auth;

namespace Loja.Api.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResultado> LoginAsync(LoginRequest request);
    Task<AuthResultado> RenovarAsync(string refreshToken);
    Task LogoutAsync(string? refreshToken);
    Task<AuthResultado> AlterarSenhaAsync(int usuarioId, AlterarSenhaRequest request);
    Task<UsuarioDto> ObterUsuarioAsync(int usuarioId);
}
