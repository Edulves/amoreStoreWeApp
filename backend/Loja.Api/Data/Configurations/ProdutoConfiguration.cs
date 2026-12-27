using Loja.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Loja.Api.Data.Configurations;

public class ProdutoConfiguration : IEntityTypeConfiguration<Produto>
{
    public void Configure(EntityTypeBuilder<Produto> b)
    {
        b.ToTable("Produtos");
        b.HasKey(p => p.Id);
        b.Property(p => p.Codigo).HasMaxLength(20).IsRequired();
        b.HasIndex(p => p.Codigo).IsUnique();
        b.Property(p => p.Nome).HasMaxLength(120).IsRequired();
        b.Property(p => p.NomeBusca).HasMaxLength(120).IsRequired();
        b.HasIndex(p => p.NomeBusca);
        b.Property(p => p.Descricao).HasMaxLength(1000);
        b.Property(p => p.PrecoVenda).HasPrecision(10, 2);
        b.HasOne(p => p.Categoria).WithMany().HasForeignKey(p => p.CategoriaId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(p => p.Fornecedor).WithMany().HasForeignKey(p => p.FornecedorId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class ProdutoVariacaoConfiguration : IEntityTypeConfiguration<ProdutoVariacao>
{
    public void Configure(EntityTypeBuilder<ProdutoVariacao> b)
    {
        b.ToTable("ProdutoVariacoes");
        b.HasKey(v => v.Id);
        b.Property(v => v.Tamanho).HasMaxLength(20).IsRequired();
        b.Property(v => v.Cor).HasMaxLength(40).IsRequired();
        b.Property(v => v.Chave).HasMaxLength(61).IsRequired();
        b.HasIndex(v => new { v.ProdutoId, v.Chave }).IsUnique();
        b.Property(v => v.Sku).HasMaxLength(40).IsRequired();
        b.HasIndex(v => v.Sku).IsUnique();
        b.Property(v => v.CodigoBarras).HasMaxLength(50);
        b.HasIndex(v => v.CodigoBarras).IsUnique(); // várias sem código são permitidas: nulos não se repetem no índice
        b.HasOne(v => v.Produto).WithMany(p => p.Variacoes).HasForeignKey(v => v.ProdutoId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class ProdutoFotoConfiguration : IEntityTypeConfiguration<ProdutoFoto>
{
    public void Configure(EntityTypeBuilder<ProdutoFoto> b)
    {
        b.ToTable("ProdutoFotos");
        b.HasKey(f => f.Id);
        b.Property(f => f.Id).ValueGeneratedNever();
        b.HasOne<Produto>().WithMany(p => p.Fotos).HasForeignKey(f => f.ProdutoId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(f => f.Arquivo).WithOne().HasForeignKey<ProdutoFotoArquivo>(a => a.Id);
        b.Navigation(f => f.Arquivo).IsRequired();
    }
}

public class ProdutoFotoArquivoConfiguration : IEntityTypeConfiguration<ProdutoFotoArquivo>
{
    public void Configure(EntityTypeBuilder<ProdutoFotoArquivo> b)
    {
        b.ToTable("ProdutoFotos"); // mesma tabela de ProdutoFoto
        b.HasKey(a => a.Id);
        b.Property(a => a.Conteudo).IsRequired();
        b.Property(a => a.TipoConteudo).HasMaxLength(20).IsRequired();
        b.Property(a => a.Miniatura).IsRequired();
        b.Property(a => a.TipoMiniatura).HasMaxLength(20).IsRequired();
    }
}
