namespace Loja.Api.Models.DTOs.Comum;

/// <summary>Uma página de uma lista. Total é a quantidade de registros em todas as páginas.</summary>
public record ResultadoPaginado<T>(List<T> Itens, int Total, int Pagina, int TamanhoPagina);
