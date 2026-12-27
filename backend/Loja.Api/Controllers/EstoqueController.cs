using System.ComponentModel.DataAnnotations;
using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.DTOs.Estoque;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Controllers;

/// <summary>Todos os perfis consultam o estoque; histórico, saldo por compra e ajustes são de Admin e Gerente.</summary>
[ApiController]
[Route("api/estoque")]
[Authorize]
public class EstoqueController(IEstoqueService estoqueService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ResultadoPaginado<EstoqueDto>>> Listar([FromQuery] FiltroPecas filtro) =>
        Ok(await estoqueService.ListarAsync(filtro));

    [HttpGet("{variacaoId:int}/compras")]
    [Authorize(Roles = "Admin,Gerente")]
    public async Task<ActionResult<List<SaldoCompraDto>>> ListarSaldos(int variacaoId) =>
        Ok(await estoqueService.ListarSaldosAsync(variacaoId));

    [HttpGet("{variacaoId:int}/movimentacoes")]
    [Authorize(Roles = "Admin,Gerente")]
    public async Task<ActionResult<ResultadoPaginado<MovimentacaoDto>>> ListarMovimentacoes(
        int variacaoId, [Range(1, 1_000_000)] int pagina = 1, [Range(1, 100)] int tamanhoPagina = 10) =>
        Ok(await estoqueService.ListarMovimentacoesAsync(variacaoId, pagina, tamanhoPagina));

    [HttpPost("ajustes")]
    [Authorize(Roles = "Admin,Gerente")]
    public async Task<ActionResult<EstoqueDto>> Ajustar(AjusteEstoqueRequest request) =>
        Ok(await estoqueService.AjustarAsync(request, User.ObterId()));
}
