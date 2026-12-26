using Loja.Api.Data;
using Loja.Api.Extensions;
using System.Text.Json.Serialization;
using Scalar.AspNetCore;

// Variáveis do .env (conexão com o banco, chave do JWT) — precisa vir antes do CreateBuilder
DotEnv.Carregar(Path.Combine(Directory.GetCurrentDirectory(), ".env"));

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddOpenApi();
builder.Services
    .AddBancoDeDados(builder.Configuration)
    .AddCamadas()
    .AddAutenticacaoJwt(builder.Configuration);

var app = builder.Build();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(); // documentação em /scalar
}

app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Aplica migrations e cria o admin inicial
await DbSeeder.SeedAsync(app.Services, app.Configuration);

app.Run();
