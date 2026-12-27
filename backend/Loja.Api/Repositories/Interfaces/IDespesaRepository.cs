using Loja.Api.Models.DTOs.Despesas;
using Loja.Api.Models.Entities;

namespace Loja.Api.Repositories.Interfaces;

public interface IDespesaRepository
{
    /// <summary>Da mais recente para a mais antiga. Total e ValorTotal consideram todas as páginas.</summary>
    Task<(List<Despesa> Itens, int Total, decimal ValorTotal)> ListarAsync(FiltroDespesas filtro);
    /// <summary>Com a categoria e quem registrou.</summary>
    Task<Despesa?> ObterPorIdAsync(int id);
    Task AdicionarAsync(Despesa despesa);
    void Remover(Despesa despesa);
    Task SalvarAsync();
}
