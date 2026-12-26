using Loja.Api.Exceptions;
using Loja.Api.Models.DTOs.Auth;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Security;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace Loja.Api.Services;

public class AuthService(
    IUsuarioRepository usuarios,
    IRefreshTokenRepository refreshTokens,
    ITokenService tokenService,
    IPasswordHasher<Usuario> hasher,
    IOptions<JwtOptions> jwtOptions,
    ILogger<AuthService> logger) : IAuthService
{
    private const int MaxTentativas = 5;
    private static readonly TimeSpan TempoBloqueio = TimeSpan.FromMinutes(15);
    private const string MensagemCredenciaisInvalidas = "E-mail ou senha inválidos.";

    public async Task<AuthResultado> LoginAsync(LoginRequest request)
    {
        var usuario = await usuarios.ObterPorEmailAsync(NormalizarEmail(request.Email));

        // Mesma mensagem para e-mail inexistente e senha errada: não revela quais e-mails existem
        if (usuario is null || !usuario.Ativo)
            throw new NaoAutorizadoException(MensagemCredenciaisInvalidas);

        if (usuario.BloqueadoAte > DateTime.UtcNow)
            throw new NaoAutorizadoException("Muitas tentativas de login. Tente novamente em alguns minutos.");

        var resultado = hasher.VerifyHashedPassword(usuario, usuario.SenhaHash, request.Senha);
        if (resultado == PasswordVerificationResult.Failed)
        {
            usuario.TentativasFalhas++;
            if (usuario.TentativasFalhas >= MaxTentativas)
            {
                usuario.BloqueadoAte = DateTime.UtcNow.Add(TempoBloqueio);
                usuario.TentativasFalhas = 0;
                logger.LogWarning("Usuário {Id} bloqueado por excesso de tentativas", usuario.Id);
            }
            await usuarios.SalvarAsync();
            throw new NaoAutorizadoException(MensagemCredenciaisInvalidas);
        }

        if (resultado == PasswordVerificationResult.SuccessRehashNeeded)
            usuario.SenhaHash = hasher.HashPassword(usuario, request.Senha);

        usuario.TentativasFalhas = 0;
        usuario.BloqueadoAte = null;
        usuario.UltimoLoginEm = DateTime.UtcNow;

        return await EmitirTokensAsync(usuario);
    }

    public async Task<AuthResultado> RenovarAsync(string refreshToken)
    {
        var atual = await refreshTokens.ObterPorHashAsync(tokenService.Hash(refreshToken))
            ?? throw new NaoAutorizadoException("Sessão inválida.");

        if (atual.RevogadoEm is not null)
        {
            // Token já usado/revogado sendo reapresentado: possível roubo. Encerra todas as sessões.
            logger.LogWarning("Reuso de refresh token detectado para o usuário {Id}", atual.UsuarioId);
            await refreshTokens.RevogarTodosDoUsuarioAsync(atual.UsuarioId);
            throw new NaoAutorizadoException("Sessão inválida.");
        }

        if (!atual.Ativo || !atual.Usuario.Ativo)
            throw new NaoAutorizadoException("Sessão expirada.");

        atual.RevogadoEm = DateTime.UtcNow; // rotação: cada refresh token vale uma única vez
        return await EmitirTokensAsync(atual.Usuario);
    }

    public async Task LogoutAsync(string? refreshToken)
    {
        if (string.IsNullOrEmpty(refreshToken)) return;

        var atual = await refreshTokens.ObterPorHashAsync(tokenService.Hash(refreshToken));
        if (atual is { RevogadoEm: null })
        {
            atual.RevogadoEm = DateTime.UtcNow;
            await refreshTokens.SalvarAsync();
        }
    }

    public async Task<UsuarioDto> RegistrarAsync(RegistrarUsuarioRequest request)
    {
        var email = NormalizarEmail(request.Email);
        if (await usuarios.EmailExisteAsync(email))
            throw new ConflitoException("Já existe um usuário com este e-mail.");

        var usuario = new Usuario
        {
            Nome = request.Nome.Trim(),
            Email = email,
            Perfil = request.Perfil
        };
        usuario.SenhaHash = hasher.HashPassword(usuario, request.Senha);

        await usuarios.AdicionarAsync(usuario);
        await usuarios.SalvarAsync();
        return UsuarioDto.De(usuario);
    }

    public async Task<UsuarioDto> ObterUsuarioAsync(int usuarioId)
    {
        var usuario = await usuarios.ObterPorIdAsync(usuarioId)
            ?? throw new NaoEncontradoException("Usuário não encontrado.");
        return UsuarioDto.De(usuario);
    }

    private async Task<AuthResultado> EmitirTokensAsync(Usuario usuario)
    {
        var (accessToken, expiraEm) = tokenService.GerarAccessToken(usuario);
        var refresh = tokenService.GerarRefreshToken();
        var refreshExpiraEm = DateTime.UtcNow.AddDays(jwtOptions.Value.RefreshTokenDays);

        await refreshTokens.AdicionarAsync(new RefreshToken
        {
            UsuarioId = usuario.Id,
            TokenHash = tokenService.Hash(refresh),
            ExpiraEm = refreshExpiraEm
        });
        await refreshTokens.SalvarAsync(); // mesmo DbContext: salva também as alterações do usuário

        return new AuthResultado(new AuthResponse(accessToken, expiraEm, UsuarioDto.De(usuario)), refresh, refreshExpiraEm);
    }

    private static string NormalizarEmail(string email) => email.Trim().ToLowerInvariant();
}
