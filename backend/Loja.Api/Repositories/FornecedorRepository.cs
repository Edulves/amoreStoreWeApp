using Loja.Api.Data;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class FornecedorRepository(AppDbContext db) : IFornecedorRepository
{
    public Task<List<Fornecedor>> ListarAsync() =>
        db.Fornecedores.AsNoTracking()
            .OrderByDescending(f => f.Ativo).ThenBy(f => f.NomeBusca).ThenBy(f => f.Id).ToListAsync();

    public Task<Fornecedor?> ObterPorIdAsync(int id) =>
        db.Fornecedores.FirstOrDefaultAsync(f => f.Id == id);

    public Task<bool> CnpjExisteAsync(string cnpj, int? exceto) =>
        db.Fornecedores.AnyAsync(f => f.Cnpj == cnpj && f.Id != exceto);

    public async Task AdicionarAsync(Fornecedor fornecedor) => await db.Fornecedores.AddAsync(fornecedor);

    public Task SalvarAsync() => db.SaveChangesAsync();
}
