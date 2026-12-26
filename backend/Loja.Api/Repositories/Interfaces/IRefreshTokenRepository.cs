using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface IRefreshTokenRepository
{
    Task<RefreshToken?> ObterPorHashAsync(string tokenHash);
    Task AdicionarAsync(RefreshToken token);
    Task RevogarTodosDoUsuarioAsync(int usuarioId);
    Task SalvarAsync();
}
