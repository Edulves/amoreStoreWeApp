using Loja.Api.Data;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class CategoriaRepository(AppDbContext db) : ICategoriaRepository
{
    public Task<List<Categoria>> ListarAsync() =>
        db.Categorias.AsNoTracking().OrderByDescending(c => c.Ativo).ThenBy(c => c.NomeBusca).ToListAsync();

    public Task<Categoria?> ObterPorIdAsync(int id) =>
        db.Categorias.FirstOrDefaultAsync(c => c.Id == id);

    public Task<bool> NomeExisteAsync(string nomeBusca, int? exceto) =>
        db.Categorias.AnyAsync(c => c.NomeBusca == nomeBusca && c.Id != exceto);

    public async Task AdicionarAsync(Categoria categoria) => await db.Categorias.AddAsync(categoria);

    public Task SalvarAsync() => db.SaveChangesAsync();
}
