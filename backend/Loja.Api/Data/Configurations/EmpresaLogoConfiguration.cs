using Loja.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Loja.Api.Data.Configurations;

public class EmpresaLogoConfiguration : IEntityTypeConfiguration<EmpresaLogo>
{
    public void Configure(EntityTypeBuilder<EmpresaLogo> b)
    {
        b.ToTable("EmpresaLogos");
        b.HasKey(l => l.EmpresaId);
        b.Property(l => l.EmpresaId).ValueGeneratedNever();
        b.Property(l => l.Conteudo).IsRequired();
        b.Property(l => l.TipoConteudo).HasMaxLength(20).IsRequired();
        b.HasOne<Empresa>().WithOne().HasForeignKey<EmpresaLogo>(l => l.EmpresaId).OnDelete(DeleteBehavior.Cascade);
    }
}
