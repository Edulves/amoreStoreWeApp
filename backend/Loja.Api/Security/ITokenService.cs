using Loja.Api.Models.Entities;

namespace Loja.Api.Security;

public interface ITokenService
{
    (string Token, DateTime ExpiraEm) GerarAccessToken(Usuario usuario);
    string GerarRefreshToken();
    string Hash(string valor);
}
