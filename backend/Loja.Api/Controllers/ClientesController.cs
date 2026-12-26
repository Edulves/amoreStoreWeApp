using Loja.Api.Models.DTOs.Clientes;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Controllers;

/// <summary>Todos os perfis: o vendedor cadastra o cliente no atendimento. Não há exclusão: o registro é desativado.</summary>
[ApiController]
[Route("api/clientes")]
[Authorize]
public class ClientesController(IClienteService clienteService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ResultadoPaginado<ClienteDto>>> Listar([FromQuery] FiltroClientes filtro) =>
        Ok(await clienteService.ListarAsync(filtro));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ClienteDto>> Obter(int id) => Ok(await clienteService.ObterAsync(id));

    [HttpPost]
    public async Task<ActionResult<ClienteDto>> Criar(SalvarClienteRequest request)
    {
        var cliente = await clienteService.CriarAsync(request);
        return CreatedAtAction(nameof(Obter), new { id = cliente.Id }, cliente);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ClienteDto>> Atualizar(int id, SalvarClienteRequest request) =>
        Ok(await clienteService.AtualizarAsync(id, request));
}
