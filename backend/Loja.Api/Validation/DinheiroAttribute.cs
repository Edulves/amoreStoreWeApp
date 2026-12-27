using System.ComponentModel.DataAnnotations;

namespace Loja.Api.Validation;

/// <summary>Valor em reais até 99.999,99, com no máximo duas casas decimais.</summary>
public class DinheiroAttribute(bool aceitaZero = false) : ValidationAttribute
{
    public override bool IsValid(object? value) =>
        value is null || (value is decimal v
            && (aceitaZero ? v >= 0 : v > 0) && v <= 99_999.99m && decimal.Round(v, 2) == v);
}
