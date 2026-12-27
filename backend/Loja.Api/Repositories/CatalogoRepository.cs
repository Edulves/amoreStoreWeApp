using Loja.Api.Data;
using Loja.Api.Models.DTOs.Catalogo;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class CatalogoRepository(AppDbContext db) : ICatalogoRepository
{
    /// <summary>A regra do que é público fica só aqui: toda consulta do catálogo parte destas peças.</summary>
    private IQueryable<ProdutoVariacao> Disponiveis => db.ProdutoVariacoes.AsNoTracking().Where(v =>
        v.Ativo && v.Produto.Ativo && v.Produto.ExibirNoCatalogo && v.ItensCompra.Any(i => i.QuantidadeRestante > 0));

    public async Task<(List<CatalogoItemDto> Itens, int Total)> ListarAsync(
        string[] palavras, int? categoriaId, string? tamanho, string? cor, int pagina, int tamanhoPagina)
    {
        var pecas = Disponiveis;
        // A chave da variação é "tamanho|cor"
        if (tamanho is not null) pecas = pecas.Where(v => v.Chave.StartsWith(tamanho + "|"));
        if (cor is not null) pecas = pecas.Where(v => v.Chave.EndsWith("|" + cor));
        foreach (var palavra in palavras)
        {
            var codigo = palavra.ToUpperInvariant();
            pecas = pecas.Where(v => v.Produto.NomeBusca.Contains(palavra) || v.Produto.Codigo.Contains(codigo)
                || v.Produto.Categoria.NomeBusca.Contains(palavra) || v.Chave.Contains(palavra));
        }

        var consulta = db.Produtos.AsNoTracking().Where(p => pecas.Any(v => v.ProdutoId == p.Id));
        if (categoriaId is not null) consulta = consulta.Where(p => p.CategoriaId == categoriaId);

        var total = await consulta.CountAsync();
        var itens = await consulta
            .OrderByDescending(p => p.CriadoEm).ThenByDescending(p => p.Id)
            .Skip((pagina - 1) * tamanhoPagina).Take(tamanhoPagina)
            .Select(p => new CatalogoItemDto(p.Codigo, p.Nome, p.PrecoVenda,
                p.Fotos.OrderBy(f => f.Ordem).Select(f => (Guid?)f.Id).FirstOrDefault()))
            .ToListAsync();
        return (itens, total);
    }

    public async Task<CatalogoProdutoDto?> ObterAsync(string codigo)
    {
        var combinacoes = await Disponiveis.Where(v => v.Produto.Codigo == codigo).OrderBy(v => v.Id)
            .Select(v => new CatalogoCombinacaoDto(v.Tamanho, v.Cor)).ToListAsync();
        if (combinacoes.Count == 0) return null;

        return await db.Produtos.AsNoTracking().Where(p => p.Codigo == codigo)
            .Select(p => new CatalogoProdutoDto(
                p.Codigo, p.Nome, p.Descricao, p.Categoria.Nome, p.PrecoVenda,
                p.Fotos.OrderBy(f => f.Ordem).Select(f => f.Id).ToList(), combinacoes))
            .FirstOrDefaultAsync();
    }

    public Task<List<CatalogoCategoriaDto>> ListarCategoriasAsync() =>
        db.Categorias.AsNoTracking().Where(c => Disponiveis.Any(v => v.Produto.CategoriaId == c.Id))
            .OrderBy(c => c.NomeBusca).Select(c => new CatalogoCategoriaDto(c.Id, c.Nome)).ToListAsync();

    public Task<List<CatalogoCombinacaoDto>> ListarCombinacoesAsync() =>
        Disponiveis.Select(v => new { v.Tamanho, v.Cor }).Distinct()
            .Select(v => new CatalogoCombinacaoDto(v.Tamanho, v.Cor)).ToListAsync();
}
