using Loja.Api.Models.DTOs.Categorias;

namespace Loja.Api.Services.Interfaces;

public interface ICategoriaDespesaService
{
    Task<List<CategoriaDto>> ListarAsync();
    Task<CategoriaDto> ObterAsync(int id);
    Task<CategoriaDto> CriarAsync(SalvarCategoriaRequest request);
    Task<CategoriaDto> AtualizarAsync(int id, SalvarCategoriaRequest request);
}
