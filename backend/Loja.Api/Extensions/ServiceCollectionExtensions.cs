using System.Security.Claims;
using System.Text;
using System.Threading.RateLimiting;
using Loja.Api.Data;
using Loja.Api.Middlewares;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Security;
using Loja.Api.Services;
using Loja.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace Loja.Api.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddBancoDeDados(this IServiceCollection services, IConfiguration config)
    {
        var connectionString = config.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
            throw new InvalidOperationException(
                "ConnectionStrings__DefaultConnection não configurada (defina no arquivo .env).");

        services.AddDbContext<AppDbContext>(o => o.UseNpgsql(connectionString));
        return services;
    }

    public static IServiceCollection AddCamadas(this IServiceCollection services)
    {
        // Repositories
        services.AddScoped<IUsuarioRepository, UsuarioRepository>();
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
        services.AddScoped<IEmpresaRepository, EmpresaRepository>();
        services.AddScoped<ICategoriaRepository, CategoriaRepository>();
        services.AddScoped<IFornecedorRepository, FornecedorRepository>();
        services.AddScoped<IClienteRepository, ClienteRepository>();
        services.AddScoped<IProdutoRepository, ProdutoRepository>();
        services.AddScoped<ICompraRepository, CompraRepository>();
        services.AddScoped<IEstoqueRepository, EstoqueRepository>();
        services.AddScoped<IVendaRepository, VendaRepository>();
        services.AddScoped<ICategoriaDespesaRepository, CategoriaDespesaRepository>();
        services.AddScoped<IDespesaRepository, DespesaRepository>();
        services.AddScoped<ICatalogoRepository, CatalogoRepository>();
        services.AddScoped<IDashboardRepository, DashboardRepository>();

        // Services
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IUsuarioService, UsuarioService>();
        services.AddScoped<IEmpresaService, EmpresaService>();
        services.AddScoped<ICategoriaService, CategoriaService>();
        services.AddScoped<IFornecedorService, FornecedorService>();
        services.AddScoped<IClienteService, ClienteService>();
        services.AddScoped<IProdutoService, ProdutoService>();
        services.AddScoped<ICompraService, CompraService>();
        services.AddScoped<IEstoqueService, EstoqueService>();
        services.AddScoped<IVendaService, VendaService>();
        services.AddScoped<ICategoriaDespesaService, CategoriaDespesaService>();
        services.AddScoped<IDespesaService, DespesaService>();
        services.AddScoped<ICatalogoService, CatalogoService>();
        services.AddScoped<IDashboardService, DashboardService>();
        services.AddSingleton<ITokenService, TokenService>();
        services.AddSingleton<IPasswordHasher<Usuario>, PasswordHasher<Usuario>>();

        // Erros
        services.AddProblemDetails();
        services.AddExceptionHandler<GlobalExceptionHandler>();
        return services;
    }

    public static IServiceCollection AddAutenticacaoJwt(this IServiceCollection services, IConfiguration config)
    {
        var secao = config.GetSection(JwtOptions.Secao);
        services.AddOptions<JwtOptions>()
            .Bind(secao)
            .Validate(o => o.Key.Length >= 32, "Jwt__Key deve ter no mínimo 32 caracteres (defina no arquivo .env).")
            .ValidateOnStart();

        var jwt = secao.Get<JwtOptions>() ?? new JwtOptions();

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(o =>
            {
                o.MapInboundClaims = false;
                o.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = jwt.Issuer,
                    ValidateAudience = true,
                    ValidAudience = jwt.Audience,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.FromSeconds(30),
                    RoleClaimType = ClaimTypes.Role,
                    NameClaimType = "name"
                };
            });

        services.AddAuthorization();

        // Limites por minuto e por IP: tentativas de login e consultas dos endpoints públicos
        services.AddRateLimiter(o =>
        {
            o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            LimitarPorIp("auth", 10);
            LimitarPorIp("catalogo", 120);
            LimitarPorIp("fotos", 600); // cada página do catálogo abre várias fotos de uma vez

            void LimitarPorIp(string politica, int porMinuto) =>
                o.AddPolicy(politica, ctx => RateLimitPartition.GetFixedWindowLimiter(
                    ctx.Connection.RemoteIpAddress?.ToString() ?? "desconhecido",
                    _ => new FixedWindowRateLimiterOptions { PermitLimit = porMinuto, Window = TimeSpan.FromMinutes(1) }));
        });

        return services;
    }
}
