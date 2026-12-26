using Loja.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Loja.Api.Data.Configurations;

public class CategoriaConfiguration : IEntityTypeConfiguration<Categoria>
{
    public void Configure(EntityTypeBuilder<Categoria> b)
    {
        b.ToTable("Categorias");
        b.HasKey(c => c.Id);
        b.Property(c => c.Nome).HasMaxLength(60).IsRequired();
        b.Property(c => c.NomeBusca).HasMaxLength(60).IsRequired();
        b.HasIndex(c => c.NomeBusca).IsUnique();
    }
}
