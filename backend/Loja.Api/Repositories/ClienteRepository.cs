using Loja.Api.Data;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Repositories;

public class ClienteRepository(AppDbContext db) : IClienteRepository
{
    public async Task<(List<Cliente> Itens, int Total)> ListarAsync(
        string? nomeBusca, string? digitos, int pagina, int tamanho)
    {
        var consulta = db.Clientes.AsNoTracking();
        if (digitos is not null)
            consulta = consulta.Where(c => c.Cpf!.StartsWith(digitos) || c.Telefone!.Contains(digitos));
        else if (nomeBusca is not null)
            consulta = consulta.Where(c => c.NomeBusca.Contains(nomeBusca));

        var total = await consulta.CountAsync();
        var itens = await consulta
            .OrderByDescending(c => c.Ativo).ThenBy(c => c.NomeBusca).ThenBy(c => c.Id)
            .Skip((pagina - 1) * tamanho).Take(tamanho).ToListAsync();
        return (itens, total);
    }

    public Task<Cliente?> ObterPorIdAsync(int id) =>
        db.Clientes.FirstOrDefaultAsync(c => c.Id == id);

    public Task<bool> CpfExisteAsync(string cpf, int? exceto) =>
        db.Clientes.AnyAsync(c => c.Cpf == cpf && c.Id != exceto);

    public async Task AdicionarAsync(Cliente cliente) => await db.Clientes.AddAsync(cliente);

    public Task SalvarAsync() => db.SaveChangesAsync();
}
