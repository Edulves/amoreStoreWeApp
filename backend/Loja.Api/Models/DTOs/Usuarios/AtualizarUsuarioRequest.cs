using System.ComponentModel.DataAnnotations;
using Loja.Api.Models.Enums;

namespace Loja.Api.Models.DTOs.Usuarios;

/// <summary>Perfil e Ativo são anuláveis para que a ausência no JSON seja erro, e não um valor padrão silencioso.</summary>
public record AtualizarUsuarioRequest(
    [Required(ErrorMessage = "Informe o nome."), StringLength(120, MinimumLength = 2, ErrorMessage = "O nome deve ter de 2 a 120 caracteres.")] string Nome,
    [Required(ErrorMessage = "Informe o e-mail."), EmailAddress(ErrorMessage = "E-mail inválido."), StringLength(180, ErrorMessage = "O e-mail deve ter no máximo 180 caracteres.")] string Email,
    [Required(ErrorMessage = "Informe o perfil."), EnumDataType(typeof(PerfilUsuario), ErrorMessage = "Perfil inválido.")] PerfilUsuario? Perfil,
    [Required(ErrorMessage = "Informe se o usuário está ativo.")] bool? Ativo);
