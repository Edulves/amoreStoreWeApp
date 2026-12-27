using Loja.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Loja.Api.Data.Configurations;

public class VendaConfiguration : IEntityTypeConfiguration<Venda>
{
    public void Configure(EntityTypeBuilder<Venda> b)
    {
        b.ToTable("Vendas");
        b.HasKey(v => v.Id);
        b.HasIndex(v => v.Data);
        b.Property(v => v.Observacoes).HasMaxLength(500);
        b.Property(v => v.Situacao).HasConversion<string>().HasMaxLength(20);
        b.Property(v => v.MotivoCancelamento).HasMaxLength(200);
        b.HasOne(v => v.Cliente).WithMany().HasForeignKey(v => v.ClienteId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(v => v.Usuario).WithMany().HasForeignKey(v => v.UsuarioId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(v => v.CanceladaPor).WithMany().HasForeignKey(v => v.CanceladaPorId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class VendaItemConfiguration : IEntityTypeConfiguration<VendaItem>
{
    public void Configure(EntityTypeBuilder<VendaItem> b)
    {
        b.ToTable("VendaItens", t => t.HasCheckConstraint("CK_VendaItens_Quantidade", "\"Quantidade\" > 0"));
        b.HasKey(i => i.Id);
        b.HasIndex(i => new { i.VendaId, i.CompraItemId }).IsUnique();
        b.Property(i => i.PrecoVenda).HasPrecision(10, 2);
        b.Property(i => i.PrecoFinal).HasPrecision(10, 2);
        b.HasOne(i => i.Venda).WithMany(v => v.Itens).HasForeignKey(i => i.VendaId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(i => i.Variacao).WithMany().HasForeignKey(i => i.VariacaoId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(i => i.CompraItem).WithMany().HasForeignKey(i => i.CompraItemId).OnDelete(DeleteBehavior.Restrict);
    }
}
