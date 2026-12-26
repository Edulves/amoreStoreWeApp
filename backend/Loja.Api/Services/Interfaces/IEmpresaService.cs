using Loja.Api.Models.DTOs.Empresa;

namespace Loja.Api.Services.Interfaces;

public interface IEmpresaService
{
    Task<EmpresaDto> ObterAsync();
    Task<EmpresaDto> AtualizarAsync(AtualizarEmpresaRequest request);
    Task<LogoArquivo> ObterLogoAsync();
    Task<EmpresaDto> SalvarLogoAsync(byte[] conteudo);
    Task<EmpresaDto> RemoverLogoAsync();
}
