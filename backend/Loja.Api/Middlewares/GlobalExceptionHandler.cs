using Loja.Api.Exceptions;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace Loja.Api.Middlewares;

/// <summary>Converte exceções em respostas ProblemDetails padronizadas.</summary>
public class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger, IProblemDetailsService problemDetails)
    : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception ex, CancellationToken ct)
    {
        var (status, titulo) = ex switch
        {
            RegraNegocioException => (StatusCodes.Status400BadRequest, ex.Message),
            NaoAutorizadoException => (StatusCodes.Status401Unauthorized, ex.Message),
            NaoEncontradoException => (StatusCodes.Status404NotFound, ex.Message),
            ConflitoException => (StatusCodes.Status409Conflict, ex.Message),
            _ => (StatusCodes.Status500InternalServerError, "Ocorreu um erro inesperado.")
        };

        if (status == StatusCodes.Status500InternalServerError)
            logger.LogError(ex, "Erro não tratado");

        context.Response.StatusCode = status;
        return await problemDetails.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = context,
            Exception = ex,
            ProblemDetails = new ProblemDetails { Status = status, Title = titulo }
        });
    }
}
