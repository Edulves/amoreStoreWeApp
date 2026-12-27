using System.Net;
using Microsoft.AspNetCore.HttpOverrides;

namespace Loja.Api.Extensions;

/// <summary>O que só faz diferença em produção: proxy reverso na frente e o front-end servido pela própria API.</summary>
public static class ProducaoExtensions
{
    /// <summary>
    /// Usa o IP e o HTTPS informados pelo proxy. Sem isso, todos os visitantes dividiriam os limites
    /// de requisições e o cookie da sessão não seria marcado como Secure.
    /// Só aceita os cabeçalhos vindos de redes privadas (as do Docker), onde fica o proxy.
    /// </summary>
    public static IServiceCollection AddProxyReverso(this IServiceCollection services) =>
        services.Configure<ForwardedHeadersOptions>(o =>
        {
            o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
            o.KnownIPNetworks.Add(new System.Net.IPNetwork(IPAddress.Parse("10.0.0.0"), 8));
            o.KnownIPNetworks.Add(new System.Net.IPNetwork(IPAddress.Parse("172.16.0.0"), 12));
            o.KnownIPNetworks.Add(new System.Net.IPNetwork(IPAddress.Parse("192.168.0.0"), 16));
        });

    /// <summary>
    /// Serve o front-end compilado, que o Dockerfile copia para wwwroot. Em desenvolvimento a pasta
    /// não existe, e quem serve as telas é o Vite.
    /// </summary>
    public static WebApplication UseFrontEnd(this WebApplication app)
    {
        if (!app.Environment.WebRootFileProvider.GetFileInfo("index.html").Exists) return app;

        var arquivos = new StaticFileOptions
        {
            OnPrepareResponse = ctx =>
            {
                // Os arquivos de /assets mudam de nome a cada versão; os outros precisam ser conferidos sempre
                var versionado = ctx.File.Exists && ctx.Context.Request.Path.StartsWithSegments("/assets");
                ctx.Context.Response.Headers.CacheControl = versionado
                    ? "public, max-age=31536000, immutable"
                    : "no-cache";
            }
        };

        app.UseStaticFiles(arquivos);

        // Endereços das telas (/catalogo, /vendas...) abrem o index.html; os da API que não existem dão 404
        app.MapFallback("/api/{**caminho}", () => Results.NotFound());
        app.MapFallbackToFile("index.html", arquivos);
        return app;
    }
}
