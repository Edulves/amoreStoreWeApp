using Loja.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Loja.Api.Data.Configurations;

public class DespesaConfiguration : IEntityTypeConfiguration<Despesa>
{
    public void Configure(EntityTypeBuilder<Despesa> b)
    {
        b.ToTable("Despesas", t => t.HasCheckConstraint("CK_Despesas_Valor", "\"Valor\" > 0"));
        b.HasKey(d => d.Id);
        b.HasIndex(d => d.Data);
        b.Property(d => d.Descricao).HasMaxLength(120).IsRequired();
        b.Property(d => d.Valor).HasPrecision(10, 2);
        b.HasOne(d => d.Categoria).WithMany().HasForeignKey(d => d.CategoriaId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(d => d.Usuario).WithMany().HasForeignKey(d => d.UsuarioId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class CategoriaDespesaConfiguration : IEntityTypeConfiguration<CategoriaDespesa>
{
    public void Configure(EntityTypeBuilder<CategoriaDespesa> b)
    {
        b.ToTable("CategoriasDespesa");
        b.HasKey(c => c.Id);
        b.Property(c => c.Nome).HasMaxLength(60).IsRequired();
        b.Property(c => c.NomeBusca).HasMaxLength(60).IsRequired();
        b.HasIndex(c => c.NomeBusca).IsUnique();
    }
}
