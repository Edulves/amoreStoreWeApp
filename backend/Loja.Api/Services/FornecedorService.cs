using Loja.Api.Exceptions;
using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Fornecedores;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;
using Loja.Api.Validation;

namespace Loja.Api.Services;

public class FornecedorService(IFornecedorRepository fornecedores) : IFornecedorService
{
    public async Task<List<FornecedorDto>> ListarAsync() =>
        (await fornecedores.ListarAsync()).Select(FornecedorDto.De).ToList();

    public async Task<FornecedorDto> ObterAsync(int id) => FornecedorDto.De(await BuscarAsync(id));

    public async Task<FornecedorDto> CriarAsync(SalvarFornecedorRequest request)
    {
        var fornecedor = new Fornecedor();
        await PreencherAsync(fornecedor, request, null);
        await fornecedores.AdicionarAsync(fornecedor);
        await fornecedores.SalvarAsync();
        return FornecedorDto.De(fornecedor);
    }

    public async Task<FornecedorDto> AtualizarAsync(int id, SalvarFornecedorRequest request)
    {
        var fornecedor = await BuscarAsync(id);
        await PreencherAsync(fornecedor, request, id);
        await fornecedores.SalvarAsync();
        return FornecedorDto.De(fornecedor);
    }

    private async Task PreencherAsync(Fornecedor fornecedor, SalvarFornecedorRequest request, int? id)
    {
        var cnpj = request.Cnpj.Limpar() is { } informado ? CnpjAttribute.Normalizar(informado) : null;
        if (cnpj is not null && await fornecedores.CnpjExisteAsync(cnpj, id))
            throw new ConflitoException("Já existe um fornecedor com este CNPJ.");

        fornecedor.Nome = request.Nome.Trim();
        fornecedor.NomeBusca = request.Nome.ParaBusca();
        fornecedor.RazaoSocial = request.RazaoSocial.Limpar();
        fornecedor.Cnpj = cnpj;
        fornecedor.Contato = request.Contato.Limpar();
        fornecedor.Telefone = request.Telefone.SoDigitos();
        fornecedor.Email = request.Email.Limpar()?.ToLowerInvariant();
        fornecedor.Observacoes = request.Observacoes.Limpar();
        fornecedor.Ativo = request.Ativo!.Value;
        request.CopiarEnderecoPara(fornecedor);
    }

    private async Task<Fornecedor> BuscarAsync(int id) =>
        await fornecedores.ObterPorIdAsync(id) ?? throw new NaoEncontradoException("Fornecedor não encontrado.");
}
