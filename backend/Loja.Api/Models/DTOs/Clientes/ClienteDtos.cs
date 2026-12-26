using System.ComponentModel.DataAnnotations;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.Entities;
using Loja.Api.Validation;

namespace Loja.Api.Models.DTOs.Clientes;

public record ClienteDto(
    int Id, string Nome, string? Cpf, string? Telefone, string? Email, DateOnly? DataNascimento,
    string? Cep, string? Logradouro, string? Numero, string? Complemento, string? Bairro, string? Cidade, string? Uf,
    string? Observacoes, bool Ativo, DateTime CriadoEm)
{
    public static ClienteDto De(Cliente c) => new(
        c.Id, c.Nome, c.Cpf, c.Telefone, c.Email, c.DataNascimento,
        c.Cep, c.Logradouro, c.Numero, c.Complemento, c.Bairro, c.Cidade, c.Uf,
        c.Observacoes, c.Ativo, c.CriadoEm);
}

/// <summary>Usado para criar e alterar. Ativo é anulável para que a ausência no JSON seja erro.</summary>
public record SalvarClienteRequest : EnderecoRequest
{
    [Required(ErrorMessage = "Informe o nome do cliente."), StringLength(120, ErrorMessage = "O nome deve ter no máximo 120 caracteres.")]
    public string Nome { get; init; } = string.Empty;

    [Cpf]
    public string? Cpf { get; init; }

    [RegularExpression(@"^\D*(\d\D*){10,11}$", ErrorMessage = "Informe o telefone com DDD.")]
    public string? Telefone { get; init; }

    [EmailAddress(ErrorMessage = "E-mail inválido."), StringLength(180, ErrorMessage = "O e-mail deve ter no máximo 180 caracteres.")]
    public string? Email { get; init; }

    [DataNascimento]
    public DateOnly? DataNascimento { get; init; }

    [StringLength(500, ErrorMessage = "As observações devem ter no máximo 500 caracteres.")]
    public string? Observacoes { get; init; }

    [Required(ErrorMessage = "Informe se o cliente está ativo.")]
    public bool? Ativo { get; init; }
}

public record FiltroClientes(
    [StringLength(120, ErrorMessage = "A pesquisa deve ter no máximo 120 caracteres.")] string? Busca = null,
    [Range(1, 1_000_000, ErrorMessage = "Página inválida.")] int Pagina = 1,
    [Range(1, 100, ErrorMessage = "O tamanho da página deve ser de 1 a 100.")] int TamanhoPagina = 30);
