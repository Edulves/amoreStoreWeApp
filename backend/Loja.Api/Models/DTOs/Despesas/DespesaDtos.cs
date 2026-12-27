using System.ComponentModel.DataAnnotations;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Validation;

namespace Loja.Api.Models.DTOs.Despesas;

public record DespesaDto(
    int Id, DateOnly Data, string Descricao, decimal Valor, int CategoriaId, string Categoria, string RegistradaPor, DateTime CriadoEm);

/// <param name="ValorTotal">Soma das despesas do filtro, em todas as páginas.</param>
public record DespesasPaginadas(List<DespesaDto> Itens, int Total, int Pagina, int TamanhoPagina, decimal ValorTotal)
    : ResultadoPaginado<DespesaDto>(Itens, Total, Pagina, TamanhoPagina);

/// <summary>Usado para criar e alterar.</summary>
public record SalvarDespesaRequest(
    [Required(ErrorMessage = "Informe a data da despesa."), DataCompra(ErrorMessage = "A data da despesa deve ser de 2000 até hoje.")] DateOnly? Data,
    [Required(ErrorMessage = "Informe a descrição da despesa."), StringLength(120, ErrorMessage = "A descrição deve ter no máximo 120 caracteres.")] string Descricao,
    [Required(ErrorMessage = "Informe o valor da despesa."), Dinheiro(ErrorMessage = "O valor deve ser de R$ 0,01 a R$ 99.999,99.")] decimal? Valor,
    [Required(ErrorMessage = "Escolha a categoria.")] int? CategoriaId);

public record FiltroDespesas(
    DateOnly? De = null,
    DateOnly? Ate = null,
    int? CategoriaId = null,
    [Range(1, 1_000_000, ErrorMessage = "Página inválida.")] int Pagina = 1,
    [Range(1, 100, ErrorMessage = "O tamanho da página deve ser de 1 a 100.")] int TamanhoPagina = 30);
