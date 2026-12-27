using Loja.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Loja.Api.Data.Configurations;

public class CompraConfiguration : IEntityTypeConfiguration<Compra>
{
    public void Configure(EntityTypeBuilder<Compra> b)
    {
        b.ToTable("Compras");
        b.HasKey(c => c.Id);
        b.HasIndex(c => c.Data);
        b.Property(c => c.Observacoes).HasMaxLength(500);
        b.HasOne(c => c.Fornecedor).WithMany().HasForeignKey(c => c.FornecedorId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(c => c.Usuario).WithMany().HasForeignKey(c => c.UsuarioId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class CompraItemConfiguration : IEntityTypeConfiguration<CompraItem>
{
    public void Configure(EntityTypeBuilder<CompraItem> b)
    {
        b.ToTable("CompraItens", t => t.HasCheckConstraint(
            "CK_CompraItens_Restante", "\"QuantidadeRestante\" >= 0 AND \"QuantidadeRestante\" <= \"Quantidade\""));
        b.HasKey(i => i.Id);
        b.HasIndex(i => new { i.CompraId, i.VariacaoId }).IsUnique();
        b.Property(i => i.CustoUnitario).HasPrecision(10, 2);
        b.Property(i => i.Versao).IsRowVersion(); // usa a coluna de sistema xmin do PostgreSQL
        b.HasOne(i => i.Compra).WithMany(c => c.Itens).HasForeignKey(i => i.CompraId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(i => i.Variacao).WithMany(v => v.ItensCompra).HasForeignKey(i => i.VariacaoId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class MovimentacaoEstoqueConfiguration : IEntityTypeConfiguration<MovimentacaoEstoque>
{
    public void Configure(EntityTypeBuilder<MovimentacaoEstoque> b)
    {
        b.ToTable("MovimentacoesEstoque");
        b.HasKey(m => m.Id);
        b.Property(m => m.Tipo).HasConversion<string>().HasMaxLength(20);
        b.Property(m => m.Motivo).HasMaxLength(200);
        b.HasOne(m => m.Variacao).WithMany().HasForeignKey(m => m.VariacaoId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(m => m.CompraItem).WithMany().HasForeignKey(m => m.CompraItemId).OnDelete(DeleteBehavior.SetNull);
        b.HasOne(m => m.Venda).WithMany().HasForeignKey(m => m.VendaId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(m => m.Usuario).WithMany().HasForeignKey(m => m.UsuarioId).OnDelete(DeleteBehavior.Restrict);
    }
}
