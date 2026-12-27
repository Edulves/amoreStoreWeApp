using Loja.Api.Exceptions;
using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Compras;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.Entities;
using Loja.Api.Models.Enums;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;

namespace Loja.Api.Services;

public class CompraService(
    ICompraRepository compras, IEstoqueRepository estoque, IFornecedorRepository fornecedores) : ICompraService
{
    public async Task<ResultadoPaginado<CompraResumoDto>> ListarAsync(FiltroCompras filtro)
    {
        var (itens, total) = await compras.ListarAsync(filtro.FornecedorId, filtro.Pagina, filtro.TamanhoPagina);
        return new ResultadoPaginado<CompraResumoDto>(itens, total, filtro.Pagina, filtro.TamanhoPagina);
    }

    public async Task<CompraDto> ObterAsync(int id) => ParaDto(await BuscarAsync(id));

    public async Task<CompraDto> CriarAsync(SalvarCompraRequest request, int usuarioId)
    {
        var compra = new Compra { UsuarioId = usuarioId };
        await PreencherAsync(compra, request, usuarioId);
        await compras.AdicionarAsync(compra);
        await compras.SalvarAsync();
        return ParaDto(await BuscarAsync(compra.Id));
    }

    public async Task<CompraDto> AtualizarAsync(int id, SalvarCompraRequest request, int usuarioId)
    {
        await PreencherAsync(await BuscarAsync(id), request, usuarioId);
        await compras.SalvarAsync();
        return ParaDto(await BuscarAsync(id));
    }

    private async Task PreencherAsync(Compra compra, SalvarCompraRequest request, int usuarioId)
    {
        if (request.FornecedorId is { } fornecedorId && fornecedorId != compra.FornecedorId
            && await fornecedores.ObterPorIdAsync(fornecedorId) is not { Ativo: true })
            throw new RegraNegocioException("Escolha um fornecedor ativo.");

        var pedidos = request.Itens;
        if (pedidos.DistinctBy(i => i.VariacaoId).Count() != pedidos.Count)
            throw new RegraNegocioException(
                "A mesma peça aparece duas vezes. Se os custos são diferentes, registre em compras separadas.");

        var idsPedidos = pedidos.Select(i => i.Id).OfType<int>().ToList();
        if (idsPedidos.Distinct().Count() != idsPedidos.Count || idsPedidos.Except(compra.Itens.Select(i => i.Id)).Any())
            throw new RegraNegocioException("Um dos itens não pertence a esta compra. Atualize a página e tente de novo.");

        var novas = pedidos.Where(i => i.Id is null).Select(i => i.VariacaoId!.Value).ToList();
        if ((await compras.VariacoesAtivasAsync(novas)).Count != novas.Count)
            throw new RegraNegocioException("Uma das peças não existe ou está desativada.");

        compra.Data = request.Data!.Value;
        compra.FornecedorId = request.FornecedorId;
        compra.Observacoes = request.Observacoes.Limpar();

        foreach (var removido in compra.Itens.Where(i => !idsPedidos.Contains(i.Id)).ToList())
        {
            if (removido.QuantidadeRestante != removido.Quantidade)
                throw new RegraNegocioException($"{Descrever(removido)} já teve saída do estoque e não pode ser removida da compra.");

            // Uma venda cancelada devolve as peças, mas continua apontando para a compra
            if (await compras.ItemTeveVendaAsync(removido.Id))
                throw new RegraNegocioException($"{Descrever(removido)} está em uma venda cancelada e não pode ser removida da compra.");

            Registrar(removido.VariacaoId, null, -removido.Quantidade, $"Peça removida da compra {compra.Id}");
            compra.Itens.Remove(removido);
            compras.RemoverItem(removido);
        }

        foreach (var pedido in pedidos)
        {
            var quantidade = pedido.Quantidade!.Value;
            if (pedido.Id is null)
            {
                var novo = new CompraItem
                {
                    VariacaoId = pedido.VariacaoId!.Value,
                    Quantidade = quantidade,
                    QuantidadeRestante = quantidade,
                    CustoUnitario = pedido.CustoUnitario!.Value
                };
                compra.Itens.Add(novo);
                estoque.Movimentar(new MovimentacaoEstoque
                {
                    VariacaoId = novo.VariacaoId,
                    CompraItem = novo,
                    Tipo = TipoMovimentacao.Compra,
                    Quantidade = quantidade,
                    UsuarioId = usuarioId
                });
                continue;
            }

            var item = compra.Itens.First(i => i.Id == pedido.Id);
            if (item.VariacaoId != pedido.VariacaoId)
                throw new RegraNegocioException("Para trocar a peça, remova o item e inclua outro.");

            var saiu = item.Quantidade - item.QuantidadeRestante;
            if (quantidade < saiu)
                throw new RegraNegocioException(
                    $"{Descrever(item)}: {saiu} já saíram do estoque, então a quantidade não pode ser menor que {saiu}.");

            if (quantidade != item.Quantidade)
            {
                Registrar(item.VariacaoId, item.Id, quantidade - item.Quantidade,
                    $"Quantidade corrigida de {item.Quantidade} para {quantidade}");
                item.Quantidade = quantidade;
                item.QuantidadeRestante = quantidade - saiu;
            }
            item.CustoUnitario = pedido.CustoUnitario!.Value;
        }

        void Registrar(int variacaoId, int? itemId, int quantidade, string motivo) =>
            estoque.Movimentar(new MovimentacaoEstoque
            {
                VariacaoId = variacaoId,
                CompraItemId = itemId,
                Tipo = TipoMovimentacao.CorrecaoCompra,
                Quantidade = quantidade,
                Motivo = motivo,
                UsuarioId = usuarioId
            });
    }

    private static string Descrever(CompraItem i) => $"{i.Variacao.Produto.Nome} ({i.Variacao.Tamanho} / {i.Variacao.Cor})";

    private async Task<Compra> BuscarAsync(int id) =>
        await compras.ObterPorIdAsync(id) ?? throw new NaoEncontradoException("Compra não encontrada.");

    private static CompraDto ParaDto(Compra c) => new(
        c.Id, c.Data, c.FornecedorId, c.Fornecedor?.Nome, c.Observacoes, c.Usuario.Nome, c.CriadoEm,
        c.Itens.OrderBy(i => i.Id).Select(i => new CompraItemDto(
            i.Id, i.VariacaoId, i.Variacao.Produto.Nome, i.Variacao.Produto.Codigo, i.Variacao.Tamanho, i.Variacao.Cor,
            i.Variacao.Sku, i.Quantidade, i.QuantidadeRestante, i.CustoUnitario)).ToList());
}
