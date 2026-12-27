using System.ComponentModel.DataAnnotations;
using Loja.Api.Validation;

namespace Loja.Api.Models.DTOs.Empresa;

/// <summary>Nome vazio indica que os dados da loja ainda não foram preenchidos.</summary>
public record EmpresaDto(
    string Nome, string? RazaoSocial, string? Cnpj, string? InscricaoEstadual, string? Telefone, string? Email, string? WhatsApp,
    string? Cep, string? Logradouro, string? Numero, string? Complemento, string? Bairro, string? Cidade, string? Uf,
    string? LogoUrl);

public record AtualizarEmpresaRequest(
    [Required(ErrorMessage = "Informe o nome da loja."), StringLength(120, ErrorMessage = "O nome deve ter no máximo 120 caracteres.")] string Nome,
    [StringLength(160, ErrorMessage = "A razão social deve ter no máximo 160 caracteres.")] string? RazaoSocial,
    [Cnpj] string? Cnpj,
    [StringLength(20, ErrorMessage = "A inscrição estadual deve ter no máximo 20 caracteres.")] string? InscricaoEstadual,
    [RegularExpression(@"^\D*(\d\D*){10,11}$", ErrorMessage = "Informe o telefone com DDD.")] string? Telefone,
    [EmailAddress(ErrorMessage = "E-mail inválido."), StringLength(180, ErrorMessage = "O e-mail deve ter no máximo 180 caracteres.")] string? Email,
    [RegularExpression(@"^\D*(\d\D*){10,11}$", ErrorMessage = "Informe o WhatsApp com DDD, sem o 55.")] string? WhatsApp,
    [RegularExpression(@"^\d{5}-?\d{3}$", ErrorMessage = "O CEP deve ter 8 números.")] string? Cep,
    [StringLength(160, ErrorMessage = "O endereço deve ter no máximo 160 caracteres.")] string? Logradouro,
    [StringLength(20, ErrorMessage = "O número deve ter no máximo 20 caracteres.")] string? Numero,
    [StringLength(80, ErrorMessage = "O complemento deve ter no máximo 80 caracteres.")] string? Complemento,
    [StringLength(80, ErrorMessage = "O bairro deve ter no máximo 80 caracteres.")] string? Bairro,
    [StringLength(80, ErrorMessage = "A cidade deve ter no máximo 80 caracteres.")] string? Cidade,
    [RegularExpression("^[A-Za-z]{2}$", ErrorMessage = "UF inválida.")] string? Uf);

public record LogoArquivo(byte[] Conteudo, string TipoConteudo);
