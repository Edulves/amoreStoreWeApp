using Loja.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Loja.Api.Data.Configurations;

public class EmpresaConfiguration : IEntityTypeConfiguration<Empresa>
{
    public void Configure(EntityTypeBuilder<Empresa> b)
    {
        b.ToTable("Empresas");
        b.HasKey(e => e.Id);
        b.Property(e => e.Id).ValueGeneratedNever();
        b.Property(e => e.Nome).HasMaxLength(120).IsRequired();
        b.Property(e => e.RazaoSocial).HasMaxLength(160);
        b.Property(e => e.Cnpj).HasMaxLength(14);
        b.Property(e => e.InscricaoEstadual).HasMaxLength(20);
        b.Property(e => e.Telefone).HasMaxLength(11);
        b.Property(e => e.Email).HasMaxLength(180);
        b.Property(e => e.WhatsApp).HasMaxLength(11);
        b.Property(e => e.Cep).HasMaxLength(8);
        b.Property(e => e.Logradouro).HasMaxLength(160);
        b.Property(e => e.Numero).HasMaxLength(20);
        b.Property(e => e.Complemento).HasMaxLength(80);
        b.Property(e => e.Bairro).HasMaxLength(80);
        b.Property(e => e.Cidade).HasMaxLength(80);
        b.Property(e => e.Uf).HasMaxLength(2);
    }
}
