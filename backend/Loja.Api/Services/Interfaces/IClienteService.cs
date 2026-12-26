using Loja.Api.Models.DTOs.Clientes;
using Loja.Api.Models.DTOs.Comum;

namespace Loja.Api.Services.Interfaces;

public interface IClienteService
{
    Task<ResultadoPaginado<ClienteDto>> ListarAsync(FiltroClientes filtro);
    Task<ClienteDto> ObterAsync(int id);
    Task<ClienteDto> CriarAsync(SalvarClienteRequest request);
    Task<ClienteDto> AtualizarAsync(int id, SalvarClienteRequest request);
}
