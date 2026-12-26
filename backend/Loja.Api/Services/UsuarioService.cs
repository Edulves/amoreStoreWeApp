using Loja.Api.Exceptions;
using Loja.Api.Models.DTOs.Usuarios;
using Loja.Api.Models.Entities;
using Loja.Api.Models.Enums;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace Loja.Api.Services;

public class UsuarioService(
    IUsuarioRepository usuarios,
    IRefreshTokenRepository refreshTokens,
    IPasswordHasher<Usuario> hasher) : IUsuarioService
{
    public async Task<List<UsuarioDetalheDto>> ListarAsync() =>
        (await usuarios.ListarAsync()).Select(UsuarioDetalheDto.De).ToList();

    public async Task<UsuarioDetalheDto> ObterAsync(int id) =>
        UsuarioDetalheDto.De(await BuscarAsync(id));

    public async Task<UsuarioDetalheDto> CriarAsync(CriarUsuarioRequest request)
    {
        var email = Usuario.NormalizarEmail(request.Email);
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
        return UsuarioDetalheDto.De(usuario);
    }

    public async Task<UsuarioDetalheDto> AtualizarAsync(int id, AtualizarUsuarioRequest request, int usuarioLogadoId)
    {
        var usuario = await BuscarAsync(id);
        var perfil = request.Perfil!.Value;
        var ativo = request.Ativo!.Value;

        // Impede o admin de se trancar para fora; assim sempre resta ao menos um admin ativo
        if (id == usuarioLogadoId && (!ativo || perfil != PerfilUsuario.Admin))
            throw new RegraNegocioException("Você não pode desativar nem mudar o perfil do seu próprio usuário.");

        var email = Usuario.NormalizarEmail(request.Email);
        if (email != usuario.Email && await usuarios.EmailExisteAsync(email))
            throw new ConflitoException("Já existe um usuário com este e-mail.");

        var foiDesativado = usuario.Ativo && !ativo;

        usuario.Nome = request.Nome.Trim();
        usuario.Email = email;
        usuario.Perfil = perfil;
        usuario.Ativo = ativo;
        await usuarios.SalvarAsync();

        if (foiDesativado)
            await refreshTokens.ExcluirTodosDoUsuarioAsync(id);

        return UsuarioDetalheDto.De(usuario);
    }

    public async Task RedefinirSenhaAsync(int id, RedefinirSenhaRequest request, int usuarioLogadoId)
    {
        // A própria senha é trocada em /api/auth/senha, que exige a senha atual
        if (id == usuarioLogadoId)
            throw new RegraNegocioException("Para trocar a sua própria senha, use a tela Minha conta.");

        var usuario = await BuscarAsync(id);
        usuario.SenhaHash = hasher.HashPassword(usuario, request.NovaSenha);
        usuario.TentativasFalhas = 0;
        usuario.BloqueadoAte = null;
        await usuarios.SalvarAsync();

        await refreshTokens.ExcluirTodosDoUsuarioAsync(id);
    }

    private async Task<Usuario> BuscarAsync(int id) =>
        await usuarios.ObterPorIdAsync(id) ?? throw new NaoEncontradoException("Usuário não encontrado.");
}
