using System.ComponentModel.DataAnnotations;
using Loja.Api.Extensions;
using Loja.Api.Models.Entities;

namespace Loja.Api.Models.DTOs.Comum;

/// <summary>Campos de endereço comuns aos cadastros, todos opcionais.</summary>
public abstract record EnderecoRequest
{
    [RegularExpression(@"^\d{5}-?\d{3}$", ErrorMessage = "O CEP deve ter 8 números.")]
    public string? Cep { get; init; }

    [StringLength(160, ErrorMessage = "O endereço deve ter no máximo 160 caracteres.")]
    public string? Logradouro { get; init; }

    [StringLength(20, ErrorMessage = "O número deve ter no máximo 20 caracteres.")]
    public string? Numero { get; init; }

    [StringLength(80, ErrorMessage = "O complemento deve ter no máximo 80 caracteres.")]
    public string? Complemento { get; init; }

    [StringLength(80, ErrorMessage = "O bairro deve ter no máximo 80 caracteres.")]
    public string? Bairro { get; init; }

    [StringLength(80, ErrorMessage = "A cidade deve ter no máximo 80 caracteres.")]
    public string? Cidade { get; init; }

    [RegularExpression("^[A-Za-z]{2}$", ErrorMessage = "UF inválida.")]
    public string? Uf { get; init; }

    public void CopiarEnderecoPara(ComEndereco destino)
    {
        destino.Cep = Cep.SoDigitos();
        destino.Logradouro = Logradouro.Limpar();
        destino.Numero = Numero.Limpar();
        destino.Complemento = Complemento.Limpar();
        destino.Bairro = Bairro.Limpar();
        destino.Cidade = Cidade.Limpar();
        destino.Uf = Uf.Limpar()?.ToUpperInvariant();
    }
}
