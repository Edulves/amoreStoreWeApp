using Loja.Api.Data;
using Loja.Api.Models.DTOs.Despesas;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class DespesaRepository(AppDbContext db) : IDespesaRepository
{
    public async Task<(List<Despesa> Itens, int Total, decimal ValorTotal)> ListarAsync(FiltroDespesas filtro)
    {
        var consulta = db.Despesas.AsNoTracking();
        if (filtro.De is { } de) consulta = consulta.Where(d => d.Data >= de);
        if (filtro.Ate is { } ate) consulta = consulta.Where(d => d.Data <= ate);
        if (filtro.CategoriaId is { } categoriaId) consulta = consulta.Where(d => d.CategoriaId == categoriaId);

        var total = await consulta.CountAsync();
        var valorTotal = await consulta.SumAsync(d => d.Valor);
        var itens = await consulta
            .OrderByDescending(d => d.Data).ThenByDescending(d => d.Id)
            .Skip((filtro.Pagina - 1) * filtro.TamanhoPagina).Take(filtro.TamanhoPagina)
            .Include(d => d.Categoria).Include(d => d.Usuario)
            .ToListAsync();
        return (itens, total, valorTotal);
    }

    public Task<Despesa?> ObterPorIdAsync(int id) =>
        db.Despesas.Include(d => d.Categoria).Include(d => d.Usuario).FirstOrDefaultAsync(d => d.Id == id);

    public async Task AdicionarAsync(Despesa despesa) => await db.Despesas.AddAsync(despesa);

    public void Remover(Despesa despesa) => db.Despesas.Remove(despesa);

    public Task SalvarAsync() => db.SaveChangesAsync();
}
