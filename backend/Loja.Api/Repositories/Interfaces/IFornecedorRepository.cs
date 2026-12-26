using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface IFornecedorRepository
{
    Task<List<Fornecedor>> ListarAsync();
    Task<Fornecedor?> ObterPorIdAsync(int id);
    /// <param name="exceto">Id do próprio registro, ao alterar.</param>
    Task<bool> CnpjExisteAsync(string cnpj, int? exceto);
    Task AdicionarAsync(Fornecedor fornecedor);
    Task SalvarAsync();
}
