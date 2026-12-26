using Loja.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Loja.Api.Data.Configurations;

public class ClienteConfiguration : IEntityTypeConfiguration<Cliente>
{
    public void Configure(EntityTypeBuilder<Cliente> b)
    {
        b.ToTable("Clientes");
        b.HasKey(c => c.Id);
        b.Property(c => c.Nome).HasMaxLength(120).IsRequired();
        b.Property(c => c.NomeBusca).HasMaxLength(120).IsRequired();
        b.HasIndex(c => c.NomeBusca);
        b.Property(c => c.Cpf).HasMaxLength(11);
        b.HasIndex(c => c.Cpf).IsUnique(); // vários sem CPF são permitidos: nulos não se repetem no índice
        b.Property(c => c.Telefone).HasMaxLength(11);
        b.Property(c => c.Email).HasMaxLength(180);
        b.Property(c => c.Observacoes).HasMaxLength(500);
        b.ConfigurarEndereco();
    }
}
