using System.ComponentModel.DataAnnotations;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.Entities;
using Loja.Api.Validation;

namespace Loja.Api.Models.DTOs.Fornecedores;

public record FornecedorDto(
    int Id, string Nome, string? RazaoSocial, string? Cnpj, string? Contato, string? Telefone, string? Email,
    string? Cep, string? Logradouro, string? Numero, string? Complemento, string? Bairro, string? Cidade, string? Uf,
    string? Observacoes, bool Ativo, DateTime CriadoEm)
{
    public static FornecedorDto De(Fornecedor f) => new(
        f.Id, f.Nome, f.RazaoSocial, f.Cnpj, f.Contato, f.Telefone, f.Email,
        f.Cep, f.Logradouro, f.Numero, f.Complemento, f.Bairro, f.Cidade, f.Uf,
        f.Observacoes, f.Ativo, f.CriadoEm);
}

/// <summary>Usado para criar e alterar. Ativo é anulável para que a ausência no JSON seja erro.</summary>
public record SalvarFornecedorRequest : EnderecoRequest
{
    [Required(ErrorMessage = "Informe o nome do fornecedor."), StringLength(120, ErrorMessage = "O nome deve ter no máximo 120 caracteres.")]
    public string Nome { get; init; } = string.Empty;

    [StringLength(160, ErrorMessage = "A razão social deve ter no máximo 160 caracteres.")]
    public string? RazaoSocial { get; init; }

    [Cnpj]
    public string? Cnpj { get; init; }

    [StringLength(120, ErrorMessage = "O contato deve ter no máximo 120 caracteres.")]
    public string? Contato { get; init; }

    [RegularExpression(@"^\D*(\d\D*){10,11}$", ErrorMessage = "Informe o telefone com DDD.")]
    public string? Telefone { get; init; }

    [EmailAddress(ErrorMessage = "E-mail inválido."), StringLength(180, ErrorMessage = "O e-mail deve ter no máximo 180 caracteres.")]
    public string? Email { get; init; }

    [StringLength(500, ErrorMessage = "As observações devem ter no máximo 500 caracteres.")]
    public string? Observacoes { get; init; }

    [Required(ErrorMessage = "Informe se o fornecedor está ativo.")]
    public bool? Ativo { get; init; }
}
