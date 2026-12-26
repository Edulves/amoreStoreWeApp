using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface IClienteRepository
{
    /// <summary>Pesquisa por parte do nome ou, se <paramref name="digitos"/> for informado, por CPF ou telefone.</summary>
    Task<(List<Cliente> Itens, int Total)> ListarAsync(string? nomeBusca, string? digitos, int pagina, int tamanho);
    Task<Cliente?> ObterPorIdAsync(int id);
    /// <param name="exceto">Id do próprio registro, ao alterar.</param>
    Task<bool> CpfExisteAsync(string cpf, int? exceto);
    Task AdicionarAsync(Cliente cliente);
    Task SalvarAsync();
}
