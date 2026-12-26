using System.ComponentModel.DataAnnotations;
using Loja.Api.Models.Enums;

namespace Loja.Api.Models.DTOs.Usuarios;

public record CriarUsuarioRequest(
    [Required(ErrorMessage = "Informe o nome."), StringLength(120, MinimumLength = 2, ErrorMessage = "O nome deve ter de 2 a 120 caracteres.")] string Nome,
    [Required(ErrorMessage = "Informe o e-mail."), EmailAddress(ErrorMessage = "E-mail inválido."), StringLength(180, ErrorMessage = "O e-mail deve ter no máximo 180 caracteres.")] string Email,
    [Required(ErrorMessage = "Informe a senha."), StringLength(100, MinimumLength = 8, ErrorMessage = "A senha deve ter de 8 a 100 caracteres.")] string Senha,
    [EnumDataType(typeof(PerfilUsuario), ErrorMessage = "Perfil inválido.")] PerfilUsuario Perfil = PerfilUsuario.Vendedor);
