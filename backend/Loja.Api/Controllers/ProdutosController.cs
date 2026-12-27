using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.DTOs.Produtos;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Controllers;

/// <summary>Todos os perfis consultam; Admin e Gerente alteram. Não há exclusão: o registro é desativado.</summary>
[ApiController]
[Route("api/produtos")]
[Authorize]
public class ProdutosController(IProdutoService produtoService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ResultadoPaginado<ProdutoResumoDto>>> Listar([FromQuery] FiltroProdutos filtro) =>
        Ok(await produtoService.ListarAsync(filtro));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProdutoDto>> Obter(int id) =>
        Ok(await produtoService.ObterAsync(id, verFornecedor: User.IsInRole("Admin") || User.IsInRole("Gerente")));

    [HttpGet("sugestoes-grade")]
    [Authorize(Roles = "Admin,Gerente")]
    public async Task<ActionResult<SugestoesGradeDto>> SugestoesGrade() => Ok(await produtoService.SugestoesGradeAsync());

    [HttpPost]
    [Authorize(Roles = "Admin,Gerente")]
    public async Task<ActionResult<ProdutoDto>> Criar(SalvarProdutoRequest request)
    {
        var produto = await produtoService.CriarAsync(request);
        return CreatedAtAction(nameof(Obter), new { id = produto.Id }, produto);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin,Gerente")]
    public async Task<ActionResult<ProdutoDto>> Atualizar(int id, SalvarProdutoRequest request) =>
        Ok(await produtoService.AtualizarAsync(id, request));

    /// <summary>O navegador reduz a foto e gera a miniatura antes de enviar.</summary>
    [HttpPost("{id:int}/fotos")]
    [Authorize(Roles = "Admin,Gerente")]
    [RequestSizeLimit(5 * 1024 * 1024)] // folga para o Service responder com a mensagem do limite de 1 MB
    public async Task<ActionResult<ProdutoDto>> AdicionarFoto(int id, IFormFile arquivo, IFormFile miniatura) =>
        Ok(await produtoService.AdicionarFotoAsync(id, await LerAsync(arquivo), await LerAsync(miniatura)));

    [HttpPut("{id:int}/fotos/ordem")]
    [Authorize(Roles = "Admin,Gerente")]
    public async Task<ActionResult<ProdutoDto>> OrdenarFotos(int id, List<Guid> fotos) =>
        Ok(await produtoService.OrdenarFotosAsync(id, fotos));

    [HttpDelete("{id:int}/fotos/{fotoId:guid}")]
    [Authorize(Roles = "Admin,Gerente")]
    public async Task<ActionResult<ProdutoDto>> RemoverFoto(int id, Guid fotoId) =>
        Ok(await produtoService.RemoverFotoAsync(id, fotoId));

    private static async Task<byte[]> LerAsync(IFormFile arquivo)
    {
        using var memoria = new MemoryStream();
        await arquivo.CopyToAsync(memoria);
        return memoria.ToArray();
    }
}
