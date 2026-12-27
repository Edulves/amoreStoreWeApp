using Loja.Api.Exceptions;
using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Categorias;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;

namespace Loja.Api.Services;

public class CategoriaDespesaService(ICategoriaDespesaRepository categorias) : ICategoriaDespesaService
{
    public async Task<List<CategoriaDto>> ListarAsync() =>
        (await categorias.ListarAsync()).Select(CategoriaDto.De).ToList();

    public async Task<CategoriaDto> ObterAsync(int id) => CategoriaDto.De(await BuscarAsync(id));

    public async Task<CategoriaDto> CriarAsync(SalvarCategoriaRequest request)
    {
        var categoria = new CategoriaDespesa();
        await PreencherAsync(categoria, request, null);
        await categorias.AdicionarAsync(categoria);
        await categorias.SalvarAsync();
        return CategoriaDto.De(categoria);
    }

    public async Task<CategoriaDto> AtualizarAsync(int id, SalvarCategoriaRequest request)
    {
        var categoria = await BuscarAsync(id);
        await PreencherAsync(categoria, request, id);
        await categorias.SalvarAsync();
        return CategoriaDto.De(categoria);
    }

    private async Task PreencherAsync(CategoriaDespesa categoria, SalvarCategoriaRequest request, int? id)
    {
        var nomeBusca = request.Nome.ParaBusca();
        if (await categorias.NomeExisteAsync(nomeBusca, id))
            throw new ConflitoException("Já existe uma categoria com este nome.");

        categoria.Nome = request.Nome.Trim();
        categoria.NomeBusca = nomeBusca;
        categoria.Ativo = request.Ativo!.Value;
    }

    private async Task<CategoriaDespesa> BuscarAsync(int id) =>
        await categorias.ObterPorIdAsync(id) ?? throw new NaoEncontradoException("Categoria não encontrada.");
}
