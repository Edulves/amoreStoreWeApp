using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface IRefreshTokenRepository
{
    Task<RefreshToken?> ObterPorHashAsync(string tokenHash);
    Task AdicionarAsync(RefreshToken token);
    Task RevogarTodosDoUsuarioAsync(int usuarioId);
    /// <summary>
    /// Encerra as sessões sem deixar tokens revogados para trás. Use em troca de senha e desativação:
    /// um token apenas revogado, ao ser reapresentado por outro aparelho, dispararia a detecção de reuso
    /// e derrubaria também a sessão nova.
    /// </summary>
    Task ExcluirTodosDoUsuarioAsync(int usuarioId);
    Task SalvarAsync();
}
