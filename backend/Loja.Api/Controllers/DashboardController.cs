using Loja.Api.Models.DTOs.Dashboard;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Controllers;

/// <summary>Todos os perfis consultam; só Admin e Gerente recebem custo, lucros e despesas.</summary>
[ApiController]
[Route("api/dashboard")]
[Authorize]
public class DashboardController(IDashboardService dashboardService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<DashboardDto>> Obter([FromQuery] FiltroDashboard filtro) =>
        Ok(await dashboardService.ObterAsync(filtro, User.IsInRole("Admin") || User.IsInRole("Gerente")));
}
