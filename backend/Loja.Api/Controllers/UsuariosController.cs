using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Usuarios;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Controllers;

/// <summary>Não há exclusão: usuários são desativados, para preservar o histórico ligado a eles.</summary>
[ApiController]
[Route("api/usuarios")]
[Authorize(Roles = "Admin")]
public class UsuariosController(IUsuarioService usuarioService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<UsuarioDetalheDto>>> Listar() => Ok(await usuarioService.ListarAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<UsuarioDetalheDto>> Obter(int id) => Ok(await usuarioService.ObterAsync(id));

    [HttpPost]
    public async Task<ActionResult<UsuarioDetalheDto>> Criar(CriarUsuarioRequest request)
    {
        var usuario = await usuarioService.CriarAsync(request);
        return CreatedAtAction(nameof(Obter), new { id = usuario.Id }, usuario);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<UsuarioDetalheDto>> Atualizar(int id, AtualizarUsuarioRequest request) =>
        Ok(await usuarioService.AtualizarAsync(id, request, User.ObterId()));

    [HttpPut("{id:int}/senha")]
    public async Task<IActionResult> RedefinirSenha(int id, RedefinirSenhaRequest request)
    {
        await usuarioService.RedefinirSenhaAsync(id, request, User.ObterId());
        return NoContent();
    }
}
