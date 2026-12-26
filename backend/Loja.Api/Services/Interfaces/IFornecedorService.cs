using Loja.Api.Models.DTOs.Fornecedores;

namespace Loja.Api.Services.Interfaces;

public interface IFornecedorService
{
    Task<List<FornecedorDto>> ListarAsync();
    Task<FornecedorDto> ObterAsync(int id);
    Task<FornecedorDto> CriarAsync(SalvarFornecedorRequest request);
    Task<FornecedorDto> AtualizarAsync(int id, SalvarFornecedorRequest request);
}
