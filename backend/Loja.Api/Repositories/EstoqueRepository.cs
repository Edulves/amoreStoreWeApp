using Loja.Api.Data;
using Loja.Api.Models.DTOs.Estoque;
using Loja.Api.Models.DTOs.Produtos;
using Loja.Api.Models.Entities;
using Loja.Api.Models.Enums;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class EstoqueRepository(AppDbContext db) : IEstoqueRepository
{
    public async Task<(List<EstoqueDto> Itens, int Total)> ListarAsync(
        string[] palavras, FiltroEstoque estoque, bool somenteAtivas, int pagina, int tamanho)
    {
        var consulta = db.ProdutoVariacoes.AsNoTracking();
        if (somenteAtivas) consulta = consulta.Where(v => v.Ativo && v.Produto.Ativo);
        foreach (var palavra in palavras)
        {
            var codigo = palavra.ToUpperInvariant();
            consulta = consulta.Where(v => v.Produto.NomeBusca.Contains(palavra) || v.Chave.Contains(palavra)
                || v.Sku.Contains(codigo) || v.Produto.Codigo.Contains(codigo) || v.CodigoBarras == palavra);
        }

        if (estoque != FiltroEstoque.Todos)
        {
            var comEstoque = estoque == FiltroEstoque.ComEstoque;
            consulta = consulta.Where(v => v.ItensCompra.Any(i => i.QuantidadeRestante > 0) == comEstoque);
        }

        var total = await consulta.CountAsync();
        var itens = await Projetar(consulta
            .OrderByDescending(v => v.Ativo && v.Produto.Ativo).ThenBy(v => v.Produto.NomeBusca)
            .ThenBy(v => v.ProdutoId).ThenBy(v => v.Id)
            .Skip((pagina - 1) * tamanho).Take(tamanho)).ToListAsync();
        return (itens, total);
    }

    public Task<EstoqueDto?> ObterAsync(int variacaoId) =>
        Projetar(db.ProdutoVariacoes.Where(v => v.Id == variacaoId)).FirstOrDefaultAsync();

    private static IQueryable<EstoqueDto> Projetar(IQueryable<ProdutoVariacao> consulta) =>
        consulta.Select(v => new EstoqueDto(
            v.Id, v.ProdutoId, v.Produto.Nome, v.Produto.Codigo, v.Tamanho, v.Cor, v.Sku,
            v.Produto.PrecoVenda, v.ItensCompra.Sum(i => i.QuantidadeRestante), v.Ativo && v.Produto.Ativo));

    public Task<List<CompraItem>> ListarItensCompraAsync(int variacaoId) =>
        db.CompraItens.Include(i => i.Compra).Where(i => i.VariacaoId == variacaoId)
            .OrderBy(i => i.Compra.Data).ThenBy(i => i.CompraId)
            .ToListAsync();

    public async Task<Dictionary<int, int>> VendidasPorItemAsync(List<int> compraItemIds) =>
        await db.VendaItens
            .Where(i => compraItemIds.Contains(i.CompraItemId) && i.Venda.Situacao == SituacaoVenda.Concluida)
            .GroupBy(i => i.CompraItemId)
            .Select(g => new { g.Key, Vendidas = g.Sum(i => i.Quantidade) })
            .ToDictionaryAsync(g => g.Key, g => g.Vendidas);

    public async Task<(List<MovimentacaoDto> Itens, int Total)> ListarMovimentacoesAsync(
        int variacaoId, int pagina, int tamanho)
    {
        var consulta = db.MovimentacoesEstoque.AsNoTracking().Where(m => m.VariacaoId == variacaoId);
        var total = await consulta.CountAsync();
        var itens = await consulta
            .OrderByDescending(m => m.Id)
            .Skip((pagina - 1) * tamanho).Take(tamanho)
            .Select(m => new MovimentacaoDto(
                m.Id, m.Tipo, m.Quantidade, m.Motivo, (int?)m.CompraItem!.CompraId, m.VendaId, m.Usuario.Nome, m.CriadoEm))
            .ToListAsync();
        return (itens, total);
    }

    public void Movimentar(MovimentacaoEstoque movimentacao) => db.MovimentacoesEstoque.Add(movimentacao);

    public Task SalvarAsync() => db.SaveChangesAsync();
}
