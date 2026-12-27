using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface ICategoriaDespesaRepository
{
    Task<List<CategoriaDespesa>> ListarAsync();
    Task<CategoriaDespesa?> ObterPorIdAsync(int id);
    /// <param name="exceto">Id do próprio registro, ao alterar.</param>
    Task<bool> NomeExisteAsync(string nomeBusca, int? exceto);
    Task AdicionarAsync(CategoriaDespesa categoria);
    Task SalvarAsync();
}
