using Loja.Api.Models.DTOs.Usuarios;

namespace Loja.Api.Services.Interfaces;

public interface IUsuarioService
{
    Task<List<UsuarioDetalheDto>> ListarAsync();
    Task<UsuarioDetalheDto> ObterAsync(int id);
    Task<UsuarioDetalheDto> CriarAsync(CriarUsuarioRequest request);
    Task<UsuarioDetalheDto> AtualizarAsync(int id, AtualizarUsuarioRequest request, int usuarioLogadoId);
    Task RedefinirSenhaAsync(int id, RedefinirSenhaRequest request, int usuarioLogadoId);
}
