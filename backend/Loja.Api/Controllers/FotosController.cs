using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Loja.Api.Controllers;

/// <summary>Públicas porque a tag img não envia o token e o catálogo não tem login. O id aleatório não pode ser adivinhado.</summary>
[ApiController]
[Route("api/fotos/{id:guid}")]
[AllowAnonymous]
[EnableRateLimiting("fotos")]
public class FotosController(IProdutoService produtoService) : ControllerBase
{
    [HttpGet]
    public Task<IActionResult> Obter(Guid id) => ResponderAsync(id, miniatura: false);

    [HttpGet("miniatura")]
    public Task<IActionResult> ObterMiniatura(Guid id) => ResponderAsync(id, miniatura: true);

    private async Task<IActionResult> ResponderAsync(Guid id, bool miniatura)
    {
        var foto = await produtoService.ObterFotoAsync(id, miniatura);
        Response.Headers.XContentTypeOptions = "nosniff";
        // Uma foto nunca muda (trocar é enviar outra, com outro id), então o navegador pode guardar a imagem
        Response.Headers.CacheControl = "public, max-age=31536000, immutable";
        return File(foto.Conteudo, foto.TipoConteudo);
    }
}
