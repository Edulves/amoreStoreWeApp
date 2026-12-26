using Loja.Api.Data;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class EmpresaRepository(AppDbContext db) : IEmpresaRepository
{
    public Task<Empresa?> ObterAsync() =>
        db.Empresas.FirstOrDefaultAsync(e => e.Id == Empresa.IdUnico);

    public async Task AdicionarAsync(Empresa empresa) => await db.Empresas.AddAsync(empresa);

    public Task<EmpresaLogo?> ObterLogoAsync() =>
        db.EmpresaLogos.FirstOrDefaultAsync(l => l.EmpresaId == Empresa.IdUnico);

    public async Task AdicionarLogoAsync(EmpresaLogo logo) => await db.EmpresaLogos.AddAsync(logo);

    public void RemoverLogo(EmpresaLogo logo) => db.EmpresaLogos.Remove(logo);

    public Task SalvarAsync() => db.SaveChangesAsync();
}
