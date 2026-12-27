using Loja.Api.Data;
using Loja.Api.Models.DTOs.Dashboard;
using Loja.Api.Models.Entities;
using Loja.Api.Models.Enums;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class DashboardRepository(AppDbContext db) : IDashboardRepository
{
    /// <summary>A regra do que conta como vendido fica só aqui.</summary>
    private IQueryable<VendaItem> Vendidos(DateOnly de, DateOnly ate) => db.VendaItens.AsNoTracking().Where(i =>
        i.Venda.Situacao == SituacaoVenda.Concluida && i.Venda.Data >= de && i.Venda.Data <= ate);

    private IQueryable<Despesa> Despesas(DateOnly de, DateOnly ate) =>
        db.Despesas.AsNoTracking().Where(d => d.Data >= de && d.Data <= ate);

    public Task<List<VendasDoDia>> VendasPorDiaAsync(DateOnly de, DateOnly ate) =>
        Vendidos(de, ate)
            .Select(i => new { i.Venda.Data, i.VendaId, i.Quantidade, i.PrecoFinal, i.CompraItem.CustoUnitario })
            .GroupBy(i => i.Data)
            .Select(g => new VendasDoDia(
                g.Key,
                g.Select(i => i.VendaId).Distinct().Count(),
                g.Sum(i => i.Quantidade),
                g.Sum(i => i.Quantidade * i.PrecoFinal),
                g.Sum(i => i.Quantidade * i.CustoUnitario)))
            .ToListAsync();

    public Task<List<DespesasDoDia>> DespesasPorDiaAsync(DateOnly de, DateOnly ate) =>
        Despesas(de, ate).GroupBy(d => d.Data)
            .Select(g => new DespesasDoDia(g.Key, g.Sum(d => d.Valor))).ToListAsync();

    public async Task<List<DespesaCategoriaDto>> DespesasPorCategoriaAsync(DateOnly de, DateOnly ate)
    {
        var somas = await Despesas(de, ate)
            .GroupBy(d => new { d.CategoriaId, d.Categoria.Nome })
            .Select(g => new { g.Key.CategoriaId, g.Key.Nome, Valor = g.Sum(d => d.Valor) })
            .OrderByDescending(c => c.Valor).ThenBy(c => c.Nome)
            .ToListAsync();
        return somas.Select(c => new DespesaCategoriaDto(c.CategoriaId, c.Nome, c.Valor)).ToList();
    }

    public async Task<List<ProdutoVendidoDto>> MaisVendidosAsync(DateOnly de, DateOnly ate, int quantidade)
    {
        var somas = await Vendidos(de, ate)
            .GroupBy(i => i.Variacao.ProdutoId)
            .Select(g => new
            {
                Id = g.Key,
                Pecas = g.Sum(i => i.Quantidade),
                Faturamento = g.Sum(i => i.Quantidade * i.PrecoFinal)
            })
            .OrderByDescending(p => p.Pecas).ThenByDescending(p => p.Faturamento).ThenBy(p => p.Id)
            .Take(quantidade)
            .ToListAsync();

        var ids = somas.Select(p => p.Id).ToList();
        var produtos = await db.Produtos.AsNoTracking().Where(p => ids.Contains(p.Id))
            .Select(p => new
            {
                p.Id,
                p.Codigo,
                p.Nome,
                CapaId = p.Fotos.OrderBy(f => f.Ordem).Select(f => (Guid?)f.Id).FirstOrDefault()
            })
            .ToDictionaryAsync(p => p.Id);

        return somas.Select(s => new ProdutoVendidoDto(
            s.Id, produtos[s.Id].Codigo, produtos[s.Id].Nome, produtos[s.Id].CapaId, s.Pecas, s.Faturamento)).ToList();
    }
}
