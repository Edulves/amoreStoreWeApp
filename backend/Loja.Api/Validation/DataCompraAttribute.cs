using System.ComponentModel.DataAnnotations;

namespace Loja.Api.Validation;

/// <summary>Aceita datas de 2000 até hoje; pega erros de digitação no ano.</summary>
public class DataCompraAttribute : ValidationAttribute
{
    public DataCompraAttribute() => ErrorMessage = "A data da compra deve ser de 2000 até hoje.";

    public override bool IsValid(object? value) =>
        value is null || (value is DateOnly data && data.Year >= 2000 && data <= DateOnly.FromDateTime(DateTime.Now));
}
