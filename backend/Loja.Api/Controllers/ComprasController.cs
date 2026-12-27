using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Compras;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Controllers;

/// <summary>Só Admin e Gerente: as respostas trazem o preço de custo.</summary>
[ApiController]
[Route("api/compras")]
[Authorize(Roles = "Admin,Gerente")]
public class ComprasController(ICompraService compraService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ResultadoPaginado<CompraResumoDto>>> Listar([FromQuery] FiltroCompras filtro) =>
        Ok(await compraService.ListarAsync(filtro));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CompraDto>> Obter(int id) => Ok(await compraService.ObterAsync(id));

    [HttpPost]
    public async Task<ActionResult<CompraDto>> Criar(SalvarCompraRequest request)
    {
        var compra = await compraService.CriarAsync(request, User.ObterId());
        return CreatedAtAction(nameof(Obter), new { id = compra.Id }, compra);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<CompraDto>> Atualizar(int id, SalvarCompraRequest request) =>
        Ok(await compraService.AtualizarAsync(id, request, User.ObterId()));
}
