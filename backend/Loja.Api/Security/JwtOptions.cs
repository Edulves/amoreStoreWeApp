namespace Loja.Api.Security;

/// <summary>Configuração do JWT. Valores vêm do .env (Jwt__Key, Jwt__Issuer, ...) ou do appsettings.</summary>
public class JwtOptions
{
    public const string Secao = "Jwt";

    public string Issuer { get; set; } = "Loja.Api";
    public string Audience { get; set; } = "Loja.Front";
    /// <summary>Chave HMAC com no mínimo 32 caracteres. Nunca versionar.</summary>
    public string Key { get; set; } = string.Empty;
    /// <summary>Validade do access token em minutos.</summary>
    public int ExpiresMinutes { get; set; } = 15;
    /// <summary>Validade do refresh token em dias.</summary>
    public int RefreshTokenDays { get; set; } = 7;
}
