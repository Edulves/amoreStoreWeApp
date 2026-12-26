using System.ComponentModel.DataAnnotations;

namespace Loja.Api.Validation;

/// <summary>Aceita datas de 1900 até hoje; pega erros de digitação como o ano 0190.</summary>
public class DataNascimentoAttribute : ValidationAttribute
{
    public DataNascimentoAttribute() => ErrorMessage = "Data de nascimento inválida.";

    public override bool IsValid(object? value) =>
        value is null || (value is DateOnly data && data.Year >= 1900 && data <= DateOnly.FromDateTime(DateTime.Now));
}
