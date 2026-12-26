using Loja.Api.Exceptions;
using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Empresa;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;
using Loja.Api.Validation;

namespace Loja.Api.Services;

public class EmpresaService(IEmpresaRepository empresas) : IEmpresaService
{
    public const int TamanhoMaximoLogo = 1024 * 1024;

    public async Task<EmpresaDto> ObterAsync() => ParaDto(await empresas.ObterAsync() ?? new Empresa());

    public async Task<EmpresaDto> AtualizarAsync(AtualizarEmpresaRequest request)
    {
        var empresa = await empresas.ObterAsync();
        if (empresa is null)
        {
            empresa = new Empresa();
            await empresas.AdicionarAsync(empresa);
        }

        empresa.Nome = request.Nome.Trim();
        empresa.RazaoSocial = request.RazaoSocial.Limpar();
        empresa.Cnpj = request.Cnpj.Limpar() is { } cnpj ? CnpjAttribute.Normalizar(cnpj) : null;
        empresa.InscricaoEstadual = request.InscricaoEstadual.Limpar();
        empresa.Telefone = request.Telefone.SoDigitos();
        empresa.Email = request.Email.Limpar()?.ToLowerInvariant();
        empresa.Cep = request.Cep.SoDigitos();
        empresa.Logradouro = request.Logradouro.Limpar();
        empresa.Numero = request.Numero.Limpar();
        empresa.Complemento = request.Complemento.Limpar();
        empresa.Bairro = request.Bairro.Limpar();
        empresa.Cidade = request.Cidade.Limpar();
        empresa.Uf = request.Uf.Limpar()?.ToUpperInvariant();

        await empresas.SalvarAsync();
        return ParaDto(empresa);
    }

    public async Task<LogoArquivo> ObterLogoAsync()
    {
        var logo = await empresas.ObterLogoAsync() ?? throw new NaoEncontradoException("A loja não tem logo.");
        return new LogoArquivo(logo.Conteudo, logo.TipoConteudo);
    }

    public async Task<EmpresaDto> SalvarLogoAsync(byte[] conteudo)
    {
        if (conteudo.Length > TamanhoMaximoLogo)
            throw new RegraNegocioException("A logo deve ter no máximo 1 MB.");

        var tipo = IdentificarImagem(conteudo)
            ?? throw new RegraNegocioException("A logo deve ser uma imagem PNG, JPG ou WebP.");

        var empresa = await empresas.ObterAsync()
            ?? throw new RegraNegocioException("Salve os dados da loja antes de enviar a logo.");

        var logo = await empresas.ObterLogoAsync();
        if (logo is null)
        {
            logo = new EmpresaLogo();
            await empresas.AdicionarLogoAsync(logo);
        }

        logo.Conteudo = conteudo;
        logo.TipoConteudo = tipo;
        empresa.LogoAtualizadaEm = DateTime.UtcNow;
        await empresas.SalvarAsync();
        return ParaDto(empresa);
    }

    public async Task<EmpresaDto> RemoverLogoAsync()
    {
        var empresa = await empresas.ObterAsync();
        if (empresa is null) return ParaDto(new Empresa());

        if (await empresas.ObterLogoAsync() is { } logo) empresas.RemoverLogo(logo);
        empresa.LogoAtualizadaEm = null;
        await empresas.SalvarAsync();
        return ParaDto(empresa);
    }

    /// <summary>Confere os primeiros bytes: a extensão e o tipo informados pelo navegador podem ser falsos.</summary>
    private static string? IdentificarImagem(ReadOnlySpan<byte> b)
    {
        if (b.StartsWith((ReadOnlySpan<byte>)[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])) return "image/png";
        if (b.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF])) return "image/jpeg";
        if (b.Length >= 12 && b.StartsWith("RIFF"u8) && b[8..12].SequenceEqual("WEBP"u8)) return "image/webp";
        return null;
    }

    private static EmpresaDto ParaDto(Empresa e) => new(
        e.Nome, e.RazaoSocial, e.Cnpj, e.InscricaoEstadual, e.Telefone, e.Email,
        e.Cep, e.Logradouro, e.Numero, e.Complemento, e.Bairro, e.Cidade, e.Uf,
        e.LogoAtualizadaEm is { } em ? $"/api/empresa/logo?v={new DateTimeOffset(em).ToUnixTimeMilliseconds()}" : null);
}
