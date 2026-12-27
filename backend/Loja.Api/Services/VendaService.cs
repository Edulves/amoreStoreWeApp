using Loja.Api.Exceptions;
using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.DTOs.Vendas;
using Loja.Api.Models.Entities;
using Loja.Api.Models.Enums;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;

namespace Loja.Api.Services;

public class VendaService(IVendaRepository vendas, IEstoqueRepository estoque, IClienteRepository clientes) : IVendaService
{
    public async Task<ResultadoPaginado<VendaResumoDto>> ListarAsync(FiltroVendas filtro, bool verCusto)
    {
        var (itens, total) = await vendas.ListarAsync(filtro);
        if (!verCusto) itens = itens.Select(v => v with { Lucro = null }).ToList();
        return new ResultadoPaginado<VendaResumoDto>(itens, total, filtro.Pagina, filtro.TamanhoPagina);
    }

    public async Task<VendaDto> ObterAsync(int id, bool verCusto) => ParaDto(await BuscarAsync(id), verCusto);

    public async Task<VendaDto> RegistrarAsync(RegistrarVendaRequest request, int usuarioId, bool verCusto)
    {
        if (request.ClienteId is { } clienteId && await clientes.ObterPorIdAsync(clienteId) is not { Ativo: true })
            throw new RegraNegocioException("Escolha um cliente ativo.");

        var pedidos = request.Itens;
        var ids = pedidos.Select(i => i.VariacaoId!.Value).Distinct().ToList();
        if (ids.Count != pedidos.Count)
            throw new RegraNegocioException("A mesma peça aparece duas vezes. Junte as quantidades em um só item.");

        var precos = await vendas.PrecosAsync(ids);
        if (precos.Count != ids.Count)
            throw new RegraNegocioException("Uma das peças não existe ou está desativada.");

        var venda = new Venda
        {
            Data = request.Data!.Value,
            ClienteId = request.ClienteId,
            Observacoes = request.Observacoes.Limpar(),
            UsuarioId = usuarioId
        };
        foreach (var pedido in pedidos) await RetirarAsync(venda, pedido, precos[pedido.VariacaoId!.Value]);

        await vendas.AdicionarAsync(venda);
        await vendas.SalvarAsync();
        return ParaDto(await BuscarAsync(venda.Id), verCusto);
    }

    /// <summary>Tira as peças da compra escolhida e, se faltar, das outras, da mais antiga para a mais nova.</summary>
    private async Task RetirarAsync(Venda venda, RegistrarVendaItemRequest pedido, decimal precoVenda)
    {
        var origens = await estoque.ListarItensCompraAsync(pedido.VariacaoId!.Value);
        if (pedido.CompraItemId is { } escolhida)
        {
            if (origens.All(o => o.Id != escolhida))
                throw new RegraNegocioException("Uma das peças não faz parte da compra escolhida.");
            origens = origens.OrderByDescending(o => o.Id == escolhida).ToList(); // mantém a ordem das demais
        }

        var falta = pedido.Quantidade!.Value;
        var disponivel = origens.Sum(o => o.QuantidadeRestante);
        if (falta > disponivel)
        {
            var peca = await estoque.ObterAsync(pedido.VariacaoId.Value);
            throw new RegraNegocioException(
                $"{peca!.Produto} ({peca.Tamanho} / {peca.Cor}): há só {disponivel} peça(s) em estoque.");
        }

        foreach (var origem in origens)
        {
            var retirada = Math.Min(falta, origem.QuantidadeRestante);
            if (retirada == 0) continue;

            origem.QuantidadeRestante -= retirada;
            falta -= retirada;
            venda.Itens.Add(new VendaItem
            {
                VariacaoId = origem.VariacaoId,
                CompraItemId = origem.Id,
                Quantidade = retirada,
                PrecoVenda = precoVenda,
                PrecoFinal = pedido.PrecoFinal!.Value
            });
            Movimentar(venda, origem, TipoMovimentacao.Venda, -retirada, null, venda.UsuarioId);
        }
    }

    public async Task<VendaDto> CancelarAsync(int id, CancelarVendaRequest request, int usuarioId, bool verCusto)
    {
        var venda = await BuscarAsync(id);
        if (venda.Situacao == SituacaoVenda.Cancelada)
            throw new RegraNegocioException("Esta venda já foi cancelada.");

        venda.Situacao = SituacaoVenda.Cancelada;
        venda.CanceladaEm = DateTime.UtcNow;
        venda.CanceladaPorId = usuarioId;
        venda.MotivoCancelamento = request.Motivo.Trim();

        // Cada peça volta para a compra de onde saiu
        foreach (var item in venda.Itens)
        {
            item.CompraItem.QuantidadeRestante += item.Quantidade;
            Movimentar(venda, item.CompraItem, TipoMovimentacao.Devolucao, item.Quantidade, venda.MotivoCancelamento, usuarioId);
        }

        await vendas.SalvarAsync();
        return ParaDto(await BuscarAsync(id), verCusto);
    }

    private void Movimentar(
        Venda venda, CompraItem origem, TipoMovimentacao tipo, int quantidade, string? motivo, int usuarioId) =>
        estoque.Movimentar(new MovimentacaoEstoque
        {
            VariacaoId = origem.VariacaoId,
            CompraItemId = origem.Id,
            Venda = venda,
            Tipo = tipo,
            Quantidade = quantidade,
            Motivo = motivo,
            UsuarioId = usuarioId
        });

    private async Task<Venda> BuscarAsync(int id) =>
        await vendas.ObterPorIdAsync(id) ?? throw new NaoEncontradoException("Venda não encontrada.");

    private static VendaDto ParaDto(Venda v, bool verCusto)
    {
        var itens = v.Itens.OrderBy(i => i.Id).Select(i => new VendaItemDto(
            i.Id, i.VariacaoId, i.Variacao.Produto.Nome, i.Variacao.Produto.Codigo, i.Variacao.Tamanho, i.Variacao.Cor,
            i.Variacao.Sku, i.CompraItem.CompraId, i.CompraItem.Compra.Data, i.Quantidade, i.PrecoVenda, i.PrecoFinal,
            verCusto ? i.CompraItem.CustoUnitario : null,
            verCusto ? i.Quantidade * (i.PrecoFinal - i.CompraItem.CustoUnitario) : null)).ToList();

        return new VendaDto(
            v.Id, v.Data, v.ClienteId, v.Cliente?.Nome, v.Observacoes, v.Usuario.Nome, v.CriadoEm,
            v.Situacao, v.CanceladaPor?.Nome, v.CanceladaEm, v.MotivoCancelamento,
            itens.Sum(i => i.Quantidade * i.PrecoFinal),
            itens.Sum(i => i.Quantidade * (i.PrecoVenda - i.PrecoFinal)),
            verCusto ? itens.Sum(i => i.Lucro) : null,
            itens);
    }
}
