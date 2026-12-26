using System.ComponentModel.DataAnnotations;
using Loja.Api.Models.Enums;

namespace Loja.Api.Models.DTOs.Auth;

public record RegistrarUsuarioRequest(
    [Required(ErrorMessage = "Informe o nome."), StringLength(120, MinimumLength = 2)] string Nome,
    [Required(ErrorMessage = "Informe o e-mail."), EmailAddress(ErrorMessage = "E-mail inválido."), StringLength(180)] string Email,
    [Required(ErrorMessage = "Informe a senha."), StringLength(100, MinimumLength = 8, ErrorMessage = "A senha deve ter ao menos 8 caracteres.")] string Senha,
    PerfilUsuario Perfil = PerfilUsuario.Vendedor);
