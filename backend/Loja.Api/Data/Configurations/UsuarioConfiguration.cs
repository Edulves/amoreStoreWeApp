using Loja.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Loja.Api.Data.Configurations;

public class UsuarioConfiguration : IEntityTypeConfiguration<Usuario>
{
    public void Configure(EntityTypeBuilder<Usuario> b)
    {
        b.ToTable("Usuarios");
        b.HasKey(u => u.Id);
        b.Property(u => u.Nome).HasMaxLength(120).IsRequired();
        b.Property(u => u.Email).HasMaxLength(180).IsRequired();
        b.HasIndex(u => u.Email).IsUnique();
        b.Property(u => u.SenhaHash).IsRequired();
        b.Property(u => u.Perfil).HasConversion<string>().HasMaxLength(20);
    }
}
