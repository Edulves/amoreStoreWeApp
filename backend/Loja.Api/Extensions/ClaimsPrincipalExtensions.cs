using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace Loja.Api.Extensions;

public static class ClaimsPrincipalExtensions
{
    /// <summary>Id do usuário logado (claim "sub" do JWT).</summary>
    public static int ObterId(this ClaimsPrincipal usuario) =>
        int.Parse(usuario.FindFirstValue(JwtRegisteredClaimNames.Sub)!);
}
