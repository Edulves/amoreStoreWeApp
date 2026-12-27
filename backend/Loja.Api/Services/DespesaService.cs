using Loja.Api.Exceptions;
using Loja.Api.Models.DTOs.Despesas;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;

namespace Loja.Api.Services;

public class DespesaService(IDespesaRepository despesas, ICategoriaDespesaRepository categorias) : IDespesaService
{
    public async Task<DespesasPaginadas> ListarAsync(FiltroDespesas filtro)
    {
        var (itens, total, valorTotal) = await despesas.ListarAsync(filtro);
        return new DespesasPaginadas(itens.Select(ParaDto).ToList(), total, filtro.Pagina, filtro.TamanhoPagina, valorTotal);
    }

    public async Task<DespesaDto> ObterAsync(int id) => ParaDto(await BuscarAsync(id));

    public async Task<DespesaDto> CriarAsync(SalvarDespesaRequest request, int usuarioId)
    {
        var despesa = new Despesa { UsuarioId = usuarioId };
        await PreencherAsync(despesa, request);
        await despesas.AdicionarAsync(despesa);
        await despesas.SalvarAsync();
        return ParaDto(await BuscarAsync(despesa.Id));
    }

    public async Task<DespesaDto> AtualizarAsync(int id, SalvarDespesaRequest request)
    {
        var despesa = await BuscarAsync(id);
        await PreencherAsync(despesa, request);
        await despesas.SalvarAsync();
        return ParaDto(despesa);
    }

    public async Task ExcluirAsync(int id)
    {
        despesas.Remover(await BuscarAsync(id));
        await despesas.SalvarAsync();
    }

    private async Task PreencherAsync(Despesa despesa, SalvarDespesaRequest request)
    {
        // Uma categoria desativada depois continua valendo para as despesas que já a usam
        if (despesa.Categoria is null || request.CategoriaId!.Value != despesa.CategoriaId)
        {
            if (await categorias.ObterPorIdAsync(request.CategoriaId!.Value) is not { Ativo: true } categoria)
                throw new RegraNegocioException("Escolha uma categoria ativa.");
            despesa.Categoria = categoria;
        }

        despesa.Data = request.Data!.Value;
        despesa.Descricao = request.Descricao.Trim();
        despesa.Valor = request.Valor!.Value;
    }

    private async Task<Despesa> BuscarAsync(int id) =>
        await despesas.ObterPorIdAsync(id) ?? throw new NaoEncontradoException("Despesa não encontrada.");

    private static DespesaDto ParaDto(Despesa d) => new(
        d.Id, d.Data, d.Descricao, d.Valor, d.CategoriaId, d.Categoria.Nome, d.Usuario.Nome, d.CriadoEm);
}
