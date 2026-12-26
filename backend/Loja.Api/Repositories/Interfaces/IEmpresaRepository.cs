using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface IEmpresaRepository
{
    Task<Empresa?> ObterAsync();
    Task AdicionarAsync(Empresa empresa);
    Task<EmpresaLogo?> ObterLogoAsync();
    Task AdicionarLogoAsync(EmpresaLogo logo);
    void RemoverLogo(EmpresaLogo logo);
    Task SalvarAsync();
}
