using System.ComponentModel.DataAnnotations;
using Loja.Api.Models.Entities;

namespace Loja.Api.Models.DTOs.Categorias;

/// <summary>Usado nas categorias de produtos e nas de despesas.</summary>
public record CategoriaDto(int Id, string Nome, bool Ativo)
{
    public static CategoriaDto De(Categoria c) => new(c.Id, c.Nome, c.Ativo);
    public static CategoriaDto De(CategoriaDespesa c) => new(c.Id, c.Nome, c.Ativo);
}

/// <summary>Usado para criar e alterar. Ativo é anulável para que a ausência no JSON seja erro.</summary>
public record SalvarCategoriaRequest(
    [Required(ErrorMessage = "Informe o nome da categoria."), StringLength(60, ErrorMessage = "O nome deve ter no máximo 60 caracteres.")] string Nome,
    [Required(ErrorMessage = "Informe se a categoria está ativa.")] bool? Ativo);
