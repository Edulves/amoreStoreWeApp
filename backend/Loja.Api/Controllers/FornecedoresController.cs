using Loja.Api.Models.DTOs.Fornecedores;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Controllers;

/// <summary>Só Admin e Gerente. Não há exclusão: o registro é desativado.</summary>
[ApiController]
[Route("api/fornecedores")]
[Authorize(Roles = "Admin,Gerente")]
public class FornecedoresController(IFornecedorService fornecedorService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<FornecedorDto>>> Listar() => Ok(await fornecedorService.ListarAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<FornecedorDto>> Obter(int id) => Ok(await fornecedorService.ObterAsync(id));

    [HttpPost]
    public async Task<ActionResult<FornecedorDto>> Criar(SalvarFornecedorRequest request)
    {
        var fornecedor = await fornecedorService.CriarAsync(request);
        return CreatedAtAction(nameof(Obter), new { id = fornecedor.Id }, fornecedor);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<FornecedorDto>> Atualizar(int id, SalvarFornecedorRequest request) =>
        Ok(await fornecedorService.AtualizarAsync(id, request));
}
