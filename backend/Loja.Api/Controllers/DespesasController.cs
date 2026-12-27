using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Despesas;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Controllers;

/// <summary>Só Admin e Gerente: as despesas fazem parte dos resultados da loja.</summary>
[ApiController]
[Route("api/despesas")]
[Authorize(Roles = "Admin,Gerente")]
public class DespesasController(IDespesaService despesaService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<DespesasPaginadas>> Listar([FromQuery] FiltroDespesas filtro) =>
        Ok(await despesaService.ListarAsync(filtro));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<DespesaDto>> Obter(int id) => Ok(await despesaService.ObterAsync(id));

    [HttpPost]
    public async Task<ActionResult<DespesaDto>> Criar(SalvarDespesaRequest request)
    {
        var despesa = await despesaService.CriarAsync(request, User.ObterId());
        return CreatedAtAction(nameof(Obter), new { id = despesa.Id }, despesa);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<DespesaDto>> Atualizar(int id, SalvarDespesaRequest request) =>
        Ok(await despesaService.AtualizarAsync(id, request));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Excluir(int id)
    {
        await despesaService.ExcluirAsync(id);
        return NoContent();
    }
}
