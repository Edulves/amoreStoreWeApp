using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.DTOs.Vendas;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Controllers;

/// <summary>Todos os perfis registram e consultam; só Admin e Gerente cancelam e recebem custo e lucro.</summary>
[ApiController]
[Route("api/vendas")]
[Authorize]
public class VendasController(IVendaService vendaService) : ControllerBase
{
    private bool VerCusto => User.IsInRole("Admin") || User.IsInRole("Gerente");

    [HttpGet]
    public async Task<ActionResult<ResultadoPaginado<VendaResumoDto>>> Listar([FromQuery] FiltroVendas filtro) =>
        Ok(await vendaService.ListarAsync(filtro, VerCusto));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<VendaDto>> Obter(int id) => Ok(await vendaService.ObterAsync(id, VerCusto));

    [HttpPost]
    public async Task<ActionResult<VendaDto>> Registrar(RegistrarVendaRequest request)
    {
        var venda = await vendaService.RegistrarAsync(request, User.ObterId(), VerCusto);
        return CreatedAtAction(nameof(Obter), new { id = venda.Id }, venda);
    }

    [HttpPost("{id:int}/cancelamento")]
    [Authorize(Roles = "Admin,Gerente")]
    public async Task<ActionResult<VendaDto>> Cancelar(int id, CancelarVendaRequest request) =>
        Ok(await vendaService.CancelarAsync(id, request, User.ObterId(), VerCusto));
}
