using Loja.Api.Models.Entities;

namespace Loja.Api.Models.DTOs.Auth;

public record UsuarioDto(int Id, string Nome, string Email, string Perfil)
{
    public static UsuarioDto De(Usuario u) => new(u.Id, u.Nome, u.Email, u.Perfil.ToString());
}
