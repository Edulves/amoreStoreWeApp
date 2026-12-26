using Loja.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Loja.Api.Data.Configurations;

public class FornecedorConfiguration : IEntityTypeConfiguration<Fornecedor>
{
    public void Configure(EntityTypeBuilder<Fornecedor> b)
    {
        b.ToTable("Fornecedores");
        b.HasKey(f => f.Id);
        b.Property(f => f.Nome).HasMaxLength(120).IsRequired();
        b.Property(f => f.NomeBusca).HasMaxLength(120).IsRequired();
        b.Property(f => f.RazaoSocial).HasMaxLength(160);
        b.Property(f => f.Cnpj).HasMaxLength(14);
        b.HasIndex(f => f.Cnpj).IsUnique(); // vários sem CNPJ são permitidos: nulos não se repetem no índice
        b.Property(f => f.Contato).HasMaxLength(120);
        b.Property(f => f.Telefone).HasMaxLength(11);
        b.Property(f => f.Email).HasMaxLength(180);
        b.Property(f => f.Observacoes).HasMaxLength(500);
        b.ConfigurarEndereco();
    }
}
