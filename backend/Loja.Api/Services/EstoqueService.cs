using Loja.Api.Exceptions;
using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.DTOs.Estoque;
using Loja.Api.Models.Entities;
using Loja.Api.Models.Enums;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;

namespace Loja.Api.Services;

public class EstoqueService(IEstoqueRepository estoque) : IEstoqueService
{
    public async Task<ResultadoPaginado<EstoqueDto>> ListarAsync(FiltroPecas filtro)
    {
        var (itens, total) = await estoque.ListarAsync(
            filtro.Busca.Palavras(), filtro.Estoque, filtro.SomenteAtivas,
            filtro.Pagina, filtro.TamanhoPagina);
        return new ResultadoPaginado<EstoqueDto>(itens, total, filtro.Pagina, filtro.TamanhoPagina);
    }

    public async Task<List<SaldoCompraDto>> ListarSaldosAsync(int variacaoId)
    {
        await BuscarAsync(variacaoId);
        var itens = await estoque.ListarItensCompraAsync(variacaoId);
        var vendidas = await estoque.VendidasPorItemAsync(itens.Select(i => i.Id).ToList());
        return itens
            .Select(i => new SaldoCompraDto(
                i.Id, i.CompraId, i.Compra.Data, i.Quantidade, i.QuantidadeRestante, vendidas.GetValueOrDefault(i.Id)))
            .ToList();
    }

    public async Task<ResultadoPaginado<MovimentacaoDto>> ListarMovimentacoesAsync(int variacaoId, int pagina, int tamanho)
    {
        await BuscarAsync(variacaoId);
        var (itens, total) = await estoque.ListarMovimentacoesAsync(variacaoId, pagina, tamanho);
        return new ResultadoPaginado<MovimentacaoDto>(itens, total, pagina, tamanho);
    }

    public async Task<EstoqueDto> AjustarAsync(AjusteEstoqueRequest request, int usuarioId)
    {
        var quantidade = request.Quantidade!.Value;
        var tipo = request.Tipo!.Value;
        if (tipo is not (TipoMovimentacao.Perda or TipoMovimentacao.Defeito or TipoMovimentacao.Contagem))
            throw new RegraNegocioException("O ajuste deve ser por perda, defeito ou contagem.");
        if (quantidade == 0)
            throw new RegraNegocioException("A quantidade do ajuste não pode ser zero.");
        if (quantidade > 0 && tipo != TipoMovimentacao.Contagem)
            throw new RegraNegocioException("Perda e defeito só tiram peças do estoque.");

        var variacaoId = request.VariacaoId!.Value;
        await BuscarAsync(variacaoId);
        var itens = await estoque.ListarItensCompraAsync(variacaoId);
        if (request.CompraItemId is { } itemId)
        {
            itens = itens.Where(i => i.Id == itemId).ToList();
            if (itens.Count == 0) throw new RegraNegocioException("Esta peça não faz parte da compra escolhida.");
        }

        if (quantidade > 0) await DevolverAsync();
        else Retirar();

        await estoque.SalvarAsync();
        return await BuscarAsync(variacaoId);

        // Uma peça só volta para uma compra de onde saiu: assim ela mantém o custo real
        async Task DevolverAsync()
        {
            if (request.CompraItemId is null)
                throw new RegraNegocioException("Escolha a compra para a qual as peças voltam.");
            // Peça vendida só volta com o cancelamento da venda; senão, voltaria duas vezes
            var vendidas = (await estoque.VendidasPorItemAsync([itens[0].Id])).GetValueOrDefault(itens[0].Id);
            var saiu = itens[0].Quantidade - itens[0].QuantidadeRestante - vendidas;
            if (quantidade > saiu)
                throw new RegraNegocioException(vendidas == 0
                    ? $"Só {saiu} peça(s) saíram desta compra. Para peças a mais, registre uma nova compra."
                    : $"Só {saiu} peça(s) saíram desta compra sem ser por venda. Para devolver uma peça vendida, cancele a venda.");
            Movimentar(itens[0], quantidade);
        }

        // Da compra mais antiga para a mais nova, dividindo entre elas se preciso
        void Retirar()
        {
            var falta = -quantidade;
            var disponivel = itens.Sum(i => i.QuantidadeRestante);
            if (falta > disponivel)
                throw new RegraNegocioException(request.CompraItemId is null
                    ? $"Há só {disponivel} peça(s) em estoque."
                    : $"Restam só {disponivel} peça(s) desta compra.");

            foreach (var item in itens)
            {
                var retirada = Math.Min(falta, item.QuantidadeRestante);
                if (retirada == 0) continue;
                Movimentar(item, -retirada);
                falta -= retirada;
            }
        }

        void Movimentar(CompraItem item, int diferenca)
        {
            item.QuantidadeRestante += diferenca;
            estoque.Movimentar(new MovimentacaoEstoque
            {
                VariacaoId = variacaoId,
                CompraItemId = item.Id,
                Tipo = tipo,
                Quantidade = diferenca,
                Motivo = request.Motivo.Trim(),
                UsuarioId = usuarioId
            });
        }
    }

    private async Task<EstoqueDto> BuscarAsync(int variacaoId) =>
        await estoque.ObterAsync(variacaoId) ?? throw new NaoEncontradoException("Peça não encontrada.");
}
