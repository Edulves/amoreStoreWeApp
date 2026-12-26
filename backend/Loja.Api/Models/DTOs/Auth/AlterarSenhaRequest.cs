using System.ComponentModel.DataAnnotations;

namespace Loja.Api.Models.DTOs.Auth;

public record AlterarSenhaRequest(
    [Required(ErrorMessage = "Informe a senha atual.")] string SenhaAtual,
    [Required(ErrorMessage = "Informe a nova senha."), StringLength(100, MinimumLength = 8, ErrorMessage = "A senha deve ter de 8 a 100 caracteres.")] string NovaSenha);
