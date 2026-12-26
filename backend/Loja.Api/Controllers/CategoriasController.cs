using Loja.Api.Models.DTOs.Categorias;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Controllers;

/// <summary>Todos os perfis consultam; Admin e Gerente alteram. Não há exclusão: o registro é desativado.</summary>
[ApiController]
[Route("api/categorias")]
[Authorize]
public class CategoriasController(ICategoriaService categoriaService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<CategoriaDto>>> Listar() => Ok(await categoriaService.ListarAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CategoriaDto>> Obter(int id) => Ok(await categoriaService.ObterAsync(id));

    [HttpPost]
    [Authorize(Roles = "Admin,Gerente")]
    public async Task<ActionResult<CategoriaDto>> Criar(SalvarCategoriaRequest request)
    {
        var categoria = await categoriaService.CriarAsync(request);
        return CreatedAtAction(nameof(Obter), new { id = categoria.Id }, categoria);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin,Gerente")]
    public async Task<ActionResult<CategoriaDto>> Atualizar(int id, SalvarCategoriaRequest request) =>
        Ok(await categoriaService.AtualizarAsync(id, request));
}
