using Loja.Api.Exceptions;
using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Clientes;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;

namespace Loja.Api.Services;

public class ClienteService(IClienteRepository clientes) : IClienteService
{
    public async Task<ResultadoPaginado<ClienteDto>> ListarAsync(FiltroClientes filtro)
    {
        var busca = filtro.Busca.Limpar();
        // Sem letras, a pessoa está digitando um CPF ou telefone, com ou sem pontuação
        var digitos = busca is not null && !busca.Any(char.IsLetter) ? busca.SoDigitos() : null;

        var (itens, total) = await clientes.ListarAsync(
            busca?.ParaBusca(), digitos, filtro.Pagina, filtro.TamanhoPagina);
        return new ResultadoPaginado<ClienteDto>(
            itens.Select(ClienteDto.De).ToList(), total, filtro.Pagina, filtro.TamanhoPagina);
    }

    public async Task<ClienteDto> ObterAsync(int id) => ClienteDto.De(await BuscarAsync(id));

    public async Task<ClienteDto> CriarAsync(SalvarClienteRequest request)
    {
        var cliente = new Cliente();
        await PreencherAsync(cliente, request, null);
        await clientes.AdicionarAsync(cliente);
        await clientes.SalvarAsync();
        return ClienteDto.De(cliente);
    }

    public async Task<ClienteDto> AtualizarAsync(int id, SalvarClienteRequest request)
    {
        var cliente = await BuscarAsync(id);
        await PreencherAsync(cliente, request, id);
        await clientes.SalvarAsync();
        return ClienteDto.De(cliente);
    }

    private async Task PreencherAsync(Cliente cliente, SalvarClienteRequest request, int? id)
    {
        var cpf = request.Cpf.SoDigitos();
        if (cpf is not null && await clientes.CpfExisteAsync(cpf, id))
            throw new ConflitoException("Já existe um cliente com este CPF.");

        cliente.Nome = request.Nome.Trim();
        cliente.NomeBusca = request.Nome.ParaBusca();
        cliente.Cpf = cpf;
        cliente.Telefone = request.Telefone.SoDigitos();
        cliente.Email = request.Email.Limpar()?.ToLowerInvariant();
        cliente.DataNascimento = request.DataNascimento;
        cliente.Observacoes = request.Observacoes.Limpar();
        cliente.Ativo = request.Ativo!.Value;
        request.CopiarEnderecoPara(cliente);
    }

    private async Task<Cliente> BuscarAsync(int id) =>
        await clientes.ObterPorIdAsync(id) ?? throw new NaoEncontradoException("Cliente não encontrado.");
}
