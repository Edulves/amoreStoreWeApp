using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Loja.Api.Models.DTOs.Auth;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Loja.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(IAuthService authService) : ControllerBase
{
    private const string CookieRefresh = "loja_refresh";

    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        var resultado = await authService.LoginAsync(request);
        GravarCookie(resultado);
        return Ok(resultado.Resposta);
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<AuthResponse>> Refresh()
    {
        var token = Request.Cookies[CookieRefresh];
        if (string.IsNullOrEmpty(token))
            return Unauthorized(new ProblemDetails { Status = 401, Title = "Sessão inválida." });

        var resultado = await authService.RenovarAsync(token);
        GravarCookie(resultado);
        return Ok(resultado.Resposta);
    }

    [HttpPost("logout")]
    [AllowAnonymous]
    public async Task<IActionResult> Logout()
    {
        await authService.LogoutAsync(Request.Cookies[CookieRefresh]);
        Response.Cookies.Delete(CookieRefresh, OpcoesCookie(DateTimeOffset.UnixEpoch));
        return NoContent();
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<UsuarioDto>> Me()
    {
        var id = User.FindFirstValue(JwtRegisteredClaimNames.Sub) ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Ok(await authService.ObterUsuarioAsync(int.Parse(id!)));
    }

    [HttpPost("registrar")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<UsuarioDto>> Registrar(RegistrarUsuarioRequest request)
    {
        var usuario = await authService.RegistrarAsync(request);
        return Created($"/api/usuarios/{usuario.Id}", usuario);
    }

    private void GravarCookie(AuthResultado resultado) =>
        Response.Cookies.Append(CookieRefresh, resultado.RefreshToken, OpcoesCookie(resultado.RefreshExpiraEm));

    private CookieOptions OpcoesCookie(DateTimeOffset expira) => new()
    {
        HttpOnly = true,                 // inacessível via JavaScript (protege contra XSS)
        Secure = Request.IsHttps,
        SameSite = SameSiteMode.Strict,  // não é enviado por outros sites (protege contra CSRF)
        Path = "/api/auth",
        Expires = expira
    };
}
