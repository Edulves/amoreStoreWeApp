using Loja.Api.Data;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class CategoriaDespesaRepository(AppDbContext db) : ICategoriaDespesaRepository
{
    public Task<List<CategoriaDespesa>> ListarAsync() =>
        db.CategoriasDespesa.AsNoTracking().OrderByDescending(c => c.Ativo).ThenBy(c => c.NomeBusca).ToListAsync();

    public Task<CategoriaDespesa?> ObterPorIdAsync(int id) =>
        db.CategoriasDespesa.FirstOrDefaultAsync(c => c.Id == id);

    public Task<bool> NomeExisteAsync(string nomeBusca, int? exceto) =>
        db.CategoriasDespesa.AnyAsync(c => c.NomeBusca == nomeBusca && c.Id != exceto);

    public async Task AdicionarAsync(CategoriaDespesa categoria) => await db.CategoriasDespesa.AddAsync(categoria);

    public Task SalvarAsync() => db.SaveChangesAsync();
}
