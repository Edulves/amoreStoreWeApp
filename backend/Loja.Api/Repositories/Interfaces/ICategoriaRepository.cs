using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface ICategoriaRepository
{
    Task<List<Categoria>> ListarAsync();
    Task<Categoria?> ObterPorIdAsync(int id);
    /// <param name="exceto">Id do próprio registro, ao alterar.</param>
    Task<bool> NomeExisteAsync(string nomeBusca, int? exceto);
    Task AdicionarAsync(Categoria categoria);
    Task SalvarAsync();
}
