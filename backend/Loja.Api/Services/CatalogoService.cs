using Loja.Api.Exceptions;
using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Catalogo;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;

namespace Loja.Api.Services;

public class CatalogoService(ICatalogoRepository catalogo, IEmpresaRepository empresas) : ICatalogoService
{
    private const int ItensPorPagina = 24;

    /// <summary>Do menor para o maior; tamanhos fora desta lista vêm depois, em ordem numérica ou alfabética.</summary>
    private static readonly string[] OrdemTamanhos =
        ["unico", "pp", "p", "m", "g", "gg", "xg", "xgg", "eg", "egg", "g1", "g2", "g3", "g4"];

    public async Task<CatalogoLojaDto> ObterLojaAsync()
    {
        var e = await empresas.ObterAsync() ?? new Empresa();
        return new CatalogoLojaDto(e.Nome, e.Cidade, e.Uf, EmpresaService.MontarLogoUrl(e), e.WhatsApp);
    }

    public async Task<CatalogoFiltrosDto> ObterFiltrosAsync()
    {
        var combinacoes = await catalogo.ListarCombinacoesAsync();
        // "Preto" e "preto" de produtos diferentes são a mesma opção
        return new CatalogoFiltrosDto(
            await catalogo.ListarCategoriasAsync(),
            OrdenarTamanhos(combinacoes.Select(c => c.Tamanho).DistinctBy(t => t.ParaBusca()), t => t).ToList(),
            combinacoes.Select(c => c.Cor).DistinctBy(c => c.ParaBusca()).OrderBy(c => c.ParaBusca(), StringComparer.Ordinal).ToList());
    }

    public async Task<ResultadoPaginado<CatalogoItemDto>> ListarAsync(FiltroCatalogo filtro)
    {
        var (itens, total) = await catalogo.ListarAsync(
            filtro.Busca.Palavras(), filtro.CategoriaId, filtro.Tamanho.Limpar()?.ParaBusca(), filtro.Cor.Limpar()?.ParaBusca(),
            filtro.Pagina, ItensPorPagina);
        return new ResultadoPaginado<CatalogoItemDto>(itens, total, filtro.Pagina, ItensPorPagina);
    }

    public async Task<CatalogoProdutoDto> ObterAsync(string codigo)
    {
        var produto = await catalogo.ObterAsync(codigo.ToUpperInvariant())
            ?? throw new NaoEncontradoException("Esta peça não está mais disponível.");
        return produto with { Combinacoes = OrdenarTamanhos(produto.Combinacoes, c => c.Tamanho).ToList() };
    }

    private static IEnumerable<T> OrdenarTamanhos<T>(IEnumerable<T> itens, Func<T, string> tamanho) =>
        itens.OrderBy(i => Array.IndexOf(OrdemTamanhos, tamanho(i).ParaBusca()) is var p and >= 0 ? p : OrdemTamanhos.Length)
            .ThenBy(i => int.TryParse(tamanho(i), out var numero) ? numero : int.MaxValue)
            .ThenBy(i => tamanho(i).ParaBusca(), StringComparer.Ordinal);
}
