using Loja.Api.Models.Entities;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Loja.Api.Data.Configurations;

public static class EnderecoConfiguration
{
    public static void ConfigurarEndereco<T>(this EntityTypeBuilder<T> b) where T : ComEndereco
    {
        b.Property(e => e.Cep).HasMaxLength(8);
        b.Property(e => e.Logradouro).HasMaxLength(160);
        b.Property(e => e.Numero).HasMaxLength(20);
        b.Property(e => e.Complemento).HasMaxLength(80);
        b.Property(e => e.Bairro).HasMaxLength(80);
        b.Property(e => e.Cidade).HasMaxLength(80);
        b.Property(e => e.Uf).HasMaxLength(2);
    }
}
