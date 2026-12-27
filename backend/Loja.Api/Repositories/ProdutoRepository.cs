using Loja.Api.Data;
using Loja.Api.Models.DTOs.Produtos;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class ProdutoRepository(AppDbContext db) : IProdutoRepository
{
    public async Task<(List<ProdutoResumoDto> Itens, int Total)> ListarAsync(
        string[] palavras, int? categoriaId, FiltroEstoque estoque, int pagina, int tamanho)
    {
        var consulta = db.Produtos.AsNoTracking();
        if (categoriaId is not null) consulta = consulta.Where(p => p.CategoriaId == categoriaId);
        foreach (var palavra in palavras)
        {
            var codigo = palavra.ToUpperInvariant();
            consulta = consulta.Where(p => p.NomeBusca.Contains(palavra) || p.Codigo.Contains(codigo)
                || p.Variacoes.Any(v => v.Sku.Contains(codigo) || v.CodigoBarras == palavra));
        }

        if (estoque != FiltroEstoque.Todos)
        {
            var comEstoque = estoque == FiltroEstoque.ComEstoque;
            consulta = consulta.Where(p =>
                p.Variacoes.Any(v => v.ItensCompra.Any(i => i.QuantidadeRestante > 0)) == comEstoque);
        }

        var total = await consulta.CountAsync();
        var itens = await consulta
            .OrderByDescending(p => p.Ativo).ThenBy(p => p.NomeBusca).ThenBy(p => p.Id)
            .Skip((pagina - 1) * tamanho).Take(tamanho)
            .Select(p => new ProdutoResumoDto(
                p.Id, p.Codigo, p.Nome, p.Categoria.Nome, p.PrecoVenda,
                p.Variacoes.SelectMany(v => v.ItensCompra).Sum(i => i.QuantidadeRestante),
                p.Fotos.OrderBy(f => f.Ordem).Select(f => (Guid?)f.Id).FirstOrDefault(),
                p.ExibirNoCatalogo, p.Ativo))
            .ToListAsync();
        return (itens, total);
    }

    public Task<Produto?> ObterPorIdAsync(int id) =>
        db.Produtos
            .Include(p => p.Categoria).Include(p => p.Fornecedor)
            .Include(p => p.Variacoes.OrderBy(v => v.Id)).Include(p => p.Fotos.OrderBy(f => f.Ordem))
            .AsSplitQuery()
            .FirstOrDefaultAsync(p => p.Id == id);

    public async Task<Dictionary<int, (int Estoque, bool TemHistorico)>> ObterEstoquesAsync(int produtoId) =>
        (await db.ProdutoVariacoes.Where(v => v.ProdutoId == produtoId)
            .Select(v => new
            {
                v.Id,
                Estoque = v.ItensCompra.Sum(i => i.QuantidadeRestante),
                TemHistorico = db.MovimentacoesEstoque.Any(m => m.VariacaoId == v.Id)
            }).ToListAsync())
        .ToDictionary(v => v.Id, v => (v.Estoque, v.TemHistorico));

    public async Task<SugestoesGradeDto> SugestoesGradeAsync() => new(
        await db.ProdutoVariacoes.Select(v => v.Tamanho).Distinct().OrderBy(t => t).ToListAsync(),
        await db.ProdutoVariacoes.Select(v => v.Cor).Distinct().OrderBy(c => c).ToListAsync());

    public async Task<int> MaiorIdAsync() => await db.Produtos.MaxAsync(p => (int?)p.Id) ?? 0;

    public Task<bool> CodigoExisteAsync(string codigo, int? exceto) =>
        db.Produtos.AnyAsync(p => p.Codigo == codigo && p.Id != exceto);

    public Task<List<string>> SkusDeOutrosAsync(List<string> skus, int? exceto) =>
        db.ProdutoVariacoes.Where(v => skus.Contains(v.Sku) && v.ProdutoId != exceto).Select(v => v.Sku).ToListAsync();

    public Task<List<string>> SkusComPrefixoAsync(string prefixo) =>
        db.ProdutoVariacoes.Where(v => v.Sku.StartsWith(prefixo)).Select(v => v.Sku).ToListAsync();

    public Task<List<string>> CodigosBarrasDeOutrosAsync(List<string> codigos, int? exceto) =>
        db.ProdutoVariacoes.Where(v => codigos.Contains(v.CodigoBarras!) && v.ProdutoId != exceto)
            .Select(v => v.CodigoBarras!).ToListAsync();

    public async Task AdicionarAsync(Produto produto) => await db.Produtos.AddAsync(produto);

    public void RemoverVariacao(ProdutoVariacao variacao) => db.ProdutoVariacoes.Remove(variacao);

    public async Task AdicionarFotoAsync(ProdutoFoto foto) => await db.ProdutoFotos.AddAsync(foto);

    public void RemoverFoto(ProdutoFoto foto) => db.ProdutoFotos.Remove(foto);

    public Task<FotoArquivo?> ObterFotoAsync(Guid id, bool miniatura) =>
        db.ProdutoFotos.Where(f => f.Id == id)
            .Select(f => miniatura
                ? new FotoArquivo(f.Arquivo.Miniatura, f.Arquivo.TipoMiniatura)
                : new FotoArquivo(f.Arquivo.Conteudo, f.Arquivo.TipoConteudo))
            .FirstOrDefaultAsync();

    public Task SalvarAsync() => db.SaveChangesAsync();
}
