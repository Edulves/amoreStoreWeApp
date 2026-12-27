using System.ComponentModel.DataAnnotations;
using Loja.Api.Validation;

namespace Loja.Api.Models.DTOs.Dashboard;

public record FiltroDashboard(
    [Required(ErrorMessage = "Informe o início do período."), DataCompra(ErrorMessage = "O início do período deve ser de 2000 até hoje.")] DateOnly? De,
    [Required(ErrorMessage = "Informe o fim do período."), DataCompra(ErrorMessage = "O fim do período deve ser de 2000 até hoje.")] DateOnly? Ate);

/// <summary>
/// Resultados do período, sem as vendas canceladas. Custo, lucros e despesas vão nulos para o Vendedor.
/// Os totais são sempre a soma dos pontos da evolução.
/// </summary>
public record DashboardDto(
    DateOnly De, DateOnly Ate, int Vendas, int Pecas, decimal Faturamento,
    decimal? Custo, decimal? LucroBruto, decimal? Despesas, decimal? LucroLiquido,
    AgrupamentoPeriodo Agrupamento, List<PontoEvolucaoDto> Evolucao,
    List<ProdutoVendidoDto> MaisVendidos, List<DespesaCategoriaDto>? DespesasPorCategoria);

public enum AgrupamentoPeriodo { Dia, Semana, Mes }

/// <summary>Um dia, uma semana (de segunda a domingo) ou um mês, sem passar das pontas do período.</summary>
public record PontoEvolucaoDto(
    DateOnly De, DateOnly Ate, int Vendas, decimal Faturamento, decimal? LucroBruto, decimal? Despesas);

public record ProdutoVendidoDto(int Id, string Codigo, string Nome, Guid? CapaId, int Pecas, decimal Faturamento);

public record DespesaCategoriaDto(int Id, string Categoria, decimal Valor);

/// <summary>Soma das vendas concluídas de um dia. Só existe para dias com venda.</summary>
public record VendasDoDia(DateOnly Data, int Vendas, int Pecas, decimal Faturamento, decimal Custo);

/// <summary>Soma das despesas de um dia. Só existe para dias com despesa.</summary>
public record DespesasDoDia(DateOnly Data, decimal Valor);
