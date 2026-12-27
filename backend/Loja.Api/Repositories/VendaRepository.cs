using Loja.Api.Data;
using Loja.Api.Models.DTOs.Vendas;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class VendaRepository(AppDbContext db) : IVendaRepository
{
    public async Task<(List<VendaResumoDto> Itens, int Total)> ListarAsync(FiltroVendas filtro)
    {
        var consulta = db.Vendas.AsNoTracking();
        if (filtro.De is { } de) consulta = consulta.Where(v => v.Data >= de);
        if (filtro.Ate is { } ate) consulta = consulta.Where(v => v.Data <= ate);
        if (filtro.Situacao is { } situacao) consulta = consulta.Where(v => v.Situacao == situacao);

        var total = await consulta.CountAsync();
        var itens = await consulta
            .OrderByDescending(v => v.Data).ThenByDescending(v => v.Id)
            .Skip((filtro.Pagina - 1) * filtro.TamanhoPagina).Take(filtro.TamanhoPagina)
            .Select(v => new VendaResumoDto(
                v.Id, v.Data, v.Cliente!.Nome, v.Usuario.Nome, v.Situacao,
                v.Itens.Sum(i => i.Quantidade),
                v.Itens.Sum(i => i.Quantidade * i.PrecoFinal),
                v.Itens.Sum(i => i.Quantidade * (i.PrecoFinal - i.CompraItem.CustoUnitario))))
            .ToListAsync();
        return (itens, total);
    }

    public Task<Venda?> ObterPorIdAsync(int id) =>
        db.Vendas
            .Include(v => v.Cliente).Include(v => v.Usuario).Include(v => v.CanceladaPor)
            .Include(v => v.Itens).ThenInclude(i => i.Variacao).ThenInclude(v => v.Produto)
            .Include(v => v.Itens).ThenInclude(i => i.CompraItem).ThenInclude(i => i.Compra)
            .FirstOrDefaultAsync(v => v.Id == id);

    public Task<Dictionary<int, decimal>> PrecosAsync(List<int> variacaoIds) =>
        db.ProdutoVariacoes.Where(v => variacaoIds.Contains(v.Id) && v.Ativo && v.Produto.Ativo)
            .Select(v => new { v.Id, v.Produto.PrecoVenda })
            .ToDictionaryAsync(v => v.Id, v => v.PrecoVenda);

    public async Task AdicionarAsync(Venda venda) => await db.Vendas.AddAsync(venda);

    public Task SalvarAsync() => db.SaveChangesAsync();
}
