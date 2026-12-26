using System.ComponentModel.DataAnnotations;

namespace Loja.Api.Validation;

/// <summary>Valida os dígitos verificadores do CPF, com ou sem pontuação.</summary>
public class CpfAttribute : ValidationAttribute
{
    public CpfAttribute() => ErrorMessage = "CPF inválido.";

    public override bool IsValid(object? value) =>
        value is null || (value is string texto && (texto.Trim().Length == 0 || CpfValido(texto)));

    private static bool CpfValido(string texto)
    {
        var cpf = new string(texto.Where(c => c is not ('.' or '-' or ' ')).ToArray());
        if (cpf.Length != 11 || !cpf.All(char.IsAsciiDigit) || cpf.Distinct().Count() == 1) return false;

        return Digito(cpf, 9) == cpf[9] - '0' && Digito(cpf, 10) == cpf[10] - '0';
    }

    private static int Digito(string cpf, int tamanho)
    {
        var soma = cpf.Take(tamanho).Select((c, i) => (c - '0') * (tamanho + 1 - i)).Sum();
        var resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}
