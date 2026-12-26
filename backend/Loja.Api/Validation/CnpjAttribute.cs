using System.ComponentModel.DataAnnotations;

namespace Loja.Api.Validation;

/// <summary>
/// Valida os dígitos verificadores do CNPJ, com ou sem pontuação, nos formatos numérico e alfanumérico.
/// Cada caractere vale o seu código ASCII menos 48; assim os dígitos mantêm o próprio valor.
/// </summary>
public class CnpjAttribute : ValidationAttribute
{
    private static readonly int[] Pesos = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

    public CnpjAttribute() => ErrorMessage = "CNPJ inválido.";

    public override bool IsValid(object? value) =>
        value is null || (value is string texto && (texto.Trim().Length == 0 || CnpjValido(Normalizar(texto))));

    public static string Normalizar(string cnpj) =>
        new(cnpj.Where(c => c is not ('.' or '/' or '-' or ' ')).Select(char.ToUpperInvariant).ToArray());

    private static bool CnpjValido(string cnpj)
    {
        if (cnpj.Length != 14) return false;
        if (!cnpj.All(char.IsAsciiLetterOrDigit) || !cnpj[12..].All(char.IsAsciiDigit)) return false;
        if (cnpj.Distinct().Count() == 1) return false;

        return Digito(cnpj, 12) == cnpj[12] - '0' && Digito(cnpj, 13) == cnpj[13] - '0';
    }

    private static int Digito(string cnpj, int tamanho)
    {
        var pesos = Pesos[(Pesos.Length - tamanho)..];
        var resto = pesos.Select((peso, i) => (cnpj[i] - '0') * peso).Sum() % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}
