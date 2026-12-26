using Loja.Api.Data;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class UsuarioRepository(AppDbContext db) : IUsuarioRepository
{
    public Task<List<Usuario>> ListarAsync() =>
        db.Usuarios.AsNoTracking().OrderByDescending(u => u.Ativo).ThenBy(u => u.Nome).ToListAsync();

    public Task<Usuario?> ObterPorIdAsync(int id) =>
        db.Usuarios.FirstOrDefaultAsync(u => u.Id == id);

    public Task<Usuario?> ObterPorEmailAsync(string email) =>
        db.Usuarios.FirstOrDefaultAsync(u => u.Email == email);

    public Task<bool> EmailExisteAsync(string email) =>
        db.Usuarios.AnyAsync(u => u.Email == email);

    public async Task AdicionarAsync(Usuario usuario) => await db.Usuarios.AddAsync(usuario);

    public Task SalvarAsync() => db.SaveChangesAsync();
}
