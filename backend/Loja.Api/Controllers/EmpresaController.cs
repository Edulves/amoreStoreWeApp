using Loja.Api.Models.DTOs.Empresa;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Controllers;

/// <summary>Todos os perfis consultam (o menu mostra nome e logo); só o Admin altera.</summary>
[ApiController]
[Route("api/empresa")]
[Authorize]
public class EmpresaController(IEmpresaService empresaService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<EmpresaDto>> Obter() => Ok(await empresaService.ObterAsync());

    [HttpPut]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<EmpresaDto>> Atualizar(AtualizarEmpresaRequest request) =>
        Ok(await empresaService.AtualizarAsync(request));

    /// <summary>Pública porque a tag img não envia o token; a logo da loja não é informação sigilosa.</summary>
    [HttpGet("logo")]
    [AllowAnonymous]
    public async Task<IActionResult> ObterLogo()
    {
        var logo = await empresaService.ObterLogoAsync();
        Response.Headers.XContentTypeOptions = "nosniff";
        // A URL muda a cada troca de logo (?v=...), então o navegador pode guardar a imagem
        Response.Headers.CacheControl = "public, max-age=31536000, immutable";
        return File(logo.Conteudo, logo.TipoConteudo);
    }

    [HttpPut("logo")]
    [Authorize(Roles = "Admin")]
    [RequestSizeLimit(5 * 1024 * 1024)] // folga para o Service responder com a mensagem do limite de 1 MB
    public async Task<ActionResult<EmpresaDto>> SalvarLogo(IFormFile arquivo)
    {
        using var memoria = new MemoryStream();
        await arquivo.CopyToAsync(memoria);
        return Ok(await empresaService.SalvarLogoAsync(memoria.ToArray()));
    }

    [HttpDelete("logo")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<EmpresaDto>> RemoverLogo() => Ok(await empresaService.RemoverLogoAsync());
}
