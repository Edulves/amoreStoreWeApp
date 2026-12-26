using Loja.Api.Models.Entities;

namespace Loja.Api.Models.DTOs.Usuarios;

/// <summary>Dados do usuário para a tela de gerenciamento (só Admin).</summary>
public record UsuarioDetalheDto(
    int Id, string Nome, string Email, string Perfil, bool Ativo, DateTime CriadoEm, DateTime? UltimoLoginEm)
{
    public static UsuarioDetalheDto De(Usuario u) =>
        new(u.Id, u.Nome, u.Email, u.Perfil.ToString(), u.Ativo, u.CriadoEm, u.UltimoLoginEm);
}
