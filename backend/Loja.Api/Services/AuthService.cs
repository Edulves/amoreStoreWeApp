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
        var usuario = await usuarios.ObterPorEmailAsync(Usuario.NormalizarEmail(request.Email));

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

    public async Task<AuthResultado> AlterarSenhaAsync(int usuarioId, AlterarSenhaRequest request)
    {
        var usuario = await usuarios.ObterPorIdAsync(usuarioId);
        if (usuario is null || !usuario.Ativo)
            throw new NaoAutorizadoException("Sessão inválida.");

        if (hasher.VerifyHashedPassword(usuario, usuario.SenhaHash, request.SenhaAtual) == PasswordVerificationResult.Failed)
            throw new RegraNegocioException("A senha atual está incorreta.");

        if (request.NovaSenha == request.SenhaAtual)
            throw new RegraNegocioException("A nova senha deve ser diferente da atual.");

        usuario.SenhaHash = hasher.HashPassword(usuario, request.NovaSenha);
        await usuarios.SalvarAsync();

        // Encerra as sessões dos outros aparelhos e abre uma nova para este
        await refreshTokens.ExcluirTodosDoUsuarioAsync(usuarioId);
        return await EmitirTokensAsync(usuario);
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
}
