using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface IUsuarioRepository
{
    Task<List<Usuario>> ListarAsync();
    Task<Usuario?> ObterPorIdAsync(int id);
    Task<Usuario?> ObterPorEmailAsync(string email);
    Task<bool> EmailExisteAsync(string email);
    Task AdicionarAsync(Usuario usuario);
    Task SalvarAsync();
}
