using Loja.Api.Data;
using Loja.Api.Models.DTOs.Compras;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class CompraRepository(AppDbContext db) : ICompraRepository
{
    public async Task<(List<CompraResumoDto> Itens, int Total)> ListarAsync(int? fornecedorId, int pagina, int tamanho)
    {
        var consulta = db.Compras.AsNoTracking();
        if (fornecedorId is not null) consulta = consulta.Where(c => c.FornecedorId == fornecedorId);

        var total = await consulta.CountAsync();
        var itens = await consulta
            .OrderByDescending(c => c.Data).ThenByDescending(c => c.Id)
            .Skip((pagina - 1) * tamanho).Take(tamanho)
            .Select(c => new CompraResumoDto(
                c.Id, c.Data, c.Fornecedor!.Nome,
                c.Itens.Sum(i => i.Quantidade), c.Itens.Sum(i => i.QuantidadeRestante),
                c.Itens.Sum(i => i.Quantidade * i.CustoUnitario)))
            .ToListAsync();
        return (itens, total);
    }

    public Task<Compra?> ObterPorIdAsync(int id) =>
        db.Compras
            .Include(c => c.Fornecedor).Include(c => c.Usuario)
            .Include(c => c.Itens.OrderBy(i => i.Id)).ThenInclude(i => i.Variacao).ThenInclude(v => v.Produto)
            .FirstOrDefaultAsync(c => c.Id == id);

    public Task<List<int>> VariacoesAtivasAsync(List<int> ids) =>
        db.ProdutoVariacoes.Where(v => ids.Contains(v.Id) && v.Ativo && v.Produto.Ativo).Select(v => v.Id).ToListAsync();

    public Task<bool> ItemTeveVendaAsync(int itemId) => db.VendaItens.AnyAsync(i => i.CompraItemId == itemId);

    public async Task AdicionarAsync(Compra compra) => await db.Compras.AddAsync(compra);

    public void RemoverItem(CompraItem item) => db.CompraItens.Remove(item);

    public Task SalvarAsync() => db.SaveChangesAsync();
}
