using Loja.Api.Models.DTOs.Catalogo;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Loja.Api.Controllers;

/// <summary>Catálogo dos clientes, sem login e só para consulta.</summary>
[ApiController]
[Route("api/catalogo")]
[AllowAnonymous]
[EnableRateLimiting("catalogo")]
public class CatalogoController(ICatalogoService catalogoService) : ControllerBase
{
    [HttpGet("loja")]
    public async Task<ActionResult<CatalogoLojaDto>> ObterLoja() => Ok(await catalogoService.ObterLojaAsync());

    [HttpGet("filtros")]
    public async Task<ActionResult<CatalogoFiltrosDto>> ObterFiltros() => Ok(await catalogoService.ObterFiltrosAsync());

    [HttpGet("produtos")]
    public async Task<ActionResult<ResultadoPaginado<CatalogoItemDto>>> Listar([FromQuery] FiltroCatalogo filtro) =>
        Ok(await catalogoService.ListarAsync(filtro));

    [HttpGet("produtos/{codigo}")]
    public async Task<ActionResult<CatalogoProdutoDto>> Obter(string codigo) => Ok(await catalogoService.ObterAsync(codigo));
}
