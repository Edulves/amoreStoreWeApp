using Loja.Api.Models.Entities;
using Loja.Api.Models.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Loja.Api.Data;

/// <summary>Cria o usuário administrador inicial quando o banco não tem nenhum usuário.</summary>
public static class DbSeeder
{
    public static async Task SeedAsync(IServiceProvider services, IConfiguration config)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<Usuario>>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("DbSeeder");

        await db.Database.MigrateAsync();

        if (await db.Usuarios.AnyAsync()) return;

        var email = config["AdminInicial:Email"];
        var senha = config["AdminInicial:Senha"];
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(senha))
        {
            logger.LogWarning("Nenhum usuário cadastrado e AdminInicial não configurado.");
            return;
        }

        var admin = new Usuario
        {
            Nome = config["AdminInicial:Nome"] ?? "Administrador",
            Email = email.Trim().ToLowerInvariant(),
            Perfil = PerfilUsuario.Admin
        };
        admin.SenhaHash = hasher.HashPassword(admin, senha);

        db.Usuarios.Add(admin);
        await db.SaveChangesAsync();
        logger.LogInformation("Usuário administrador inicial criado: {Email}", admin.Email);
    }
}
