using Loja.Api.Models.DTOs.Catalogo;
using Loja.Api.Models.DTOs.Comum;

namespace Loja.Api.Services.Interfaces;

public interface ICatalogoService
{
    Task<CatalogoLojaDto> ObterLojaAsync();
    Task<CatalogoFiltrosDto> ObterFiltrosAsync();
    Task<ResultadoPaginado<CatalogoItemDto>> ListarAsync(FiltroCatalogo filtro);
    Task<CatalogoProdutoDto> ObterAsync(string codigo);
}
