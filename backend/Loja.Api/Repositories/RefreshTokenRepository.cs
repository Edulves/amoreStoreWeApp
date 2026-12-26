using Loja.Api.Data;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class RefreshTokenRepository(AppDbContext db) : IRefreshTokenRepository
{
    public Task<RefreshToken?> ObterPorHashAsync(string tokenHash) =>
        db.RefreshTokens.Include(r => r.Usuario).FirstOrDefaultAsync(r => r.TokenHash == tokenHash);

    public async Task AdicionarAsync(RefreshToken token) => await db.RefreshTokens.AddAsync(token);

    public async Task RevogarTodosDoUsuarioAsync(int usuarioId)
    {
        var agora = DateTime.UtcNow;
        await db.RefreshTokens
            .Where(r => r.UsuarioId == usuarioId && r.RevogadoEm == null)
            .ExecuteUpdateAsync(s => s.SetProperty(r => r.RevogadoEm, agora));
    }

    public Task ExcluirTodosDoUsuarioAsync(int usuarioId) =>
        db.RefreshTokens.Where(r => r.UsuarioId == usuarioId).ExecuteDeleteAsync();

    public Task SalvarAsync() => db.SaveChangesAsync();
}
