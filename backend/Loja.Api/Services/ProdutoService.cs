using Loja.Api.Exceptions;
using Loja.Api.Extensions;
using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.DTOs.Produtos;
using Loja.Api.Models.Entities;
using Loja.Api.Repositories.Interfaces;
using Loja.Api.Services.Interfaces;
using Loja.Api.Validation;

namespace Loja.Api.Services;

public class ProdutoService(
    IProdutoRepository produtos, ICategoriaRepository categorias, IFornecedorRepository fornecedores) : IProdutoService
{
    public const int MaximoFotos = 5;
    public const int TamanhoMaximoFoto = 1024 * 1024;
    public const int TamanhoMaximoMiniatura = 150 * 1024;

    public async Task<ResultadoPaginado<ProdutoResumoDto>> ListarAsync(FiltroProdutos filtro)
    {
        var (itens, total) = await produtos.ListarAsync(
            filtro.Busca.Palavras(), filtro.CategoriaId, filtro.Estoque, filtro.Pagina, filtro.TamanhoPagina);
        return new ResultadoPaginado<ProdutoResumoDto>(itens, total, filtro.Pagina, filtro.TamanhoPagina);
    }

    public async Task<ProdutoDto> ObterAsync(int id, bool verFornecedor)
    {
        var dto = await ParaDtoAsync(await BuscarAsync(id));
        return verFornecedor ? dto : dto with { FornecedorId = null, Fornecedor = null };
    }

    public Task<SugestoesGradeDto> SugestoesGradeAsync() => produtos.SugestoesGradeAsync();

    public async Task<ProdutoDto> CriarAsync(SalvarProdutoRequest request)
    {
        var produto = new Produto { Codigo = await GerarCodigoAsync(request.Codigo) };
        await PreencherAsync(produto, request, null);
        await produtos.AdicionarAsync(produto);
        await produtos.SalvarAsync();
        return await ParaDtoAsync(produto);
    }

    public async Task<ProdutoDto> AtualizarAsync(int id, SalvarProdutoRequest request)
    {
        var produto = await BuscarAsync(id);
        await PreencherAsync(produto, request, id);
        await produtos.SalvarAsync();
        return await ParaDtoAsync(produto);
    }

    private async Task PreencherAsync(Produto produto, SalvarProdutoRequest request, int? id)
    {
        if (request.Codigo.Limpar()?.ToUpperInvariant() is { } codigo)
        {
            if (await produtos.CodigoExisteAsync(codigo, id))
                throw new ConflitoException($"Já existe um produto com o código {codigo}.");
            produto.Codigo = codigo;
        }

        // Categoria ou fornecedor desativado só é aceito se o produto já era dele
        if (id is null || produto.CategoriaId != request.CategoriaId)
        {
            produto.Categoria = await categorias.ObterPorIdAsync(request.CategoriaId!.Value) is { Ativo: true } categoria
                ? categoria
                : throw new RegraNegocioException("Escolha uma categoria ativa.");
            produto.CategoriaId = categoria.Id;
        }
        if (produto.FornecedorId != request.FornecedorId)
        {
            produto.Fornecedor = request.FornecedorId is not { } fornecedorId ? null
                : await fornecedores.ObterPorIdAsync(fornecedorId) is { Ativo: true } fornecedor ? fornecedor
                : throw new RegraNegocioException("Escolha um fornecedor ativo.");
            produto.FornecedorId = request.FornecedorId;
        }

        produto.Nome = request.Nome.Trim();
        produto.NomeBusca = request.Nome.ParaBusca();
        produto.Descricao = request.Descricao.Limpar();
        produto.PrecoVenda = request.PrecoVenda!.Value;
        produto.ExibirNoCatalogo = request.ExibirNoCatalogo!.Value;
        produto.Ativo = request.Ativo!.Value;
        await PreencherVariacoesAsync(produto, request.Variacoes, id);
    }

    private async Task PreencherVariacoesAsync(Produto produto, List<SalvarVariacaoRequest> pedidas, int? id)
    {
        if (Repetido(pedidas.Select(v => ProdutoVariacao.MontarChave(v.Tamanho, v.Cor))) is { } chave)
        {
            var repetida = pedidas.First(v => ProdutoVariacao.MontarChave(v.Tamanho, v.Cor) == chave);
            throw new RegraNegocioException($"A combinação {repetida.Tamanho.Trim()} / {repetida.Cor.Trim()} está repetida.");
        }

        var skus = pedidas.Select(v => v.Sku.Limpar()?.ToUpperInvariant()).OfType<string>().ToList();
        if (Repetido(skus) is { } skuRepetido)
            throw new RegraNegocioException($"O SKU {skuRepetido} está repetido neste produto.");
        if ((await produtos.SkusDeOutrosAsync(skus, id)).FirstOrDefault() is { } skuDeOutro)
            throw new ConflitoException($"O SKU {skuDeOutro} já é de outro produto.");

        var barras = pedidas.Select(v => v.CodigoBarras.Limpar()).OfType<string>().ToList();
        if (Repetido(barras) is { } barraRepetida)
            throw new RegraNegocioException($"O código de barras {barraRepetida} está repetido neste produto.");
        if ((await produtos.CodigosBarrasDeOutrosAsync(barras, id)).FirstOrDefault() is { } barraDeOutro)
            throw new ConflitoException($"O código de barras {barraDeOutro} já é de outro produto.");

        var idsPedidos = pedidas.Select(v => v.Id).OfType<int>().ToList();
        if (Repetido(idsPedidos.Select(i => i.ToString())) is not null
            || idsPedidos.Except(produto.Variacoes.Select(v => v.Id)).Any())
            throw new RegraNegocioException("Uma das combinações não pertence a este produto. Atualize a página e tente de novo.");

        // Quem saiu da lista é removido, desde que nunca tenha passado pelo estoque
        var removidas = produto.Variacoes.Where(v => !idsPedidos.Contains(v.Id)).ToList();
        if (removidas.Count > 0)
        {
            var estoques = await produtos.ObterEstoquesAsync(produto.Id);
            if (removidas.Find(v => estoques[v.Id].TemHistorico) is { } comHistorico)
                throw new RegraNegocioException(
                    $"A combinação {comHistorico.Tamanho} / {comHistorico.Cor} já teve estoque. Desative em vez de remover.");
            foreach (var removida in removidas)
            {
                produto.Variacoes.Remove(removida);
                produtos.RemoverVariacao(removida);
            }
        }

        var usados = new HashSet<string>(skus);
        usados.UnionWith(await produtos.SkusComPrefixoAsync(produto.Codigo + "-"));
        foreach (var pedida in pedidas)
        {
            var variacao = produto.Variacoes.Find(v => pedida.Id is not null && v.Id == pedida.Id);
            if (variacao is null)
            {
                variacao = new ProdutoVariacao();
                produto.Variacoes.Add(variacao);
            }

            variacao.Tamanho = pedida.Tamanho.Trim();
            variacao.Cor = pedida.Cor.Trim();
            variacao.Chave = ProdutoVariacao.MontarChave(pedida.Tamanho, pedida.Cor);
            variacao.CodigoBarras = pedida.CodigoBarras.Limpar();
            variacao.Ativo = pedida.Ativo!.Value;
            if (pedida.Sku.Limpar()?.ToUpperInvariant() is { } sku) variacao.Sku = sku;
            else if (variacao.Sku.Length == 0) variacao.Sku = GerarSku(produto.Codigo, variacao, usados);
        }
    }

    /// <summary>Usa o código informado ou o próximo número livre, com pelo menos 4 dígitos.</summary>
    private async Task<string> GerarCodigoAsync(string? informado)
    {
        if (informado.Limpar() is { } codigo) return codigo.ToUpperInvariant();

        var numero = await produtos.MaiorIdAsync() + 1;
        while (await produtos.CodigoExisteAsync(numero.ToString("D4"), null)) numero++;
        return numero.ToString("D4");
    }

    /// <summary>Produto 0012, cor "Azul claro", tamanho M: "0012-AZUCLA-M". Se já existir, ganha um número no fim.</summary>
    private static string GerarSku(string codigo, ProdutoVariacao variacao, HashSet<string> usados)
    {
        var cor = string.Concat(variacao.Cor.ParaBusca().Split(' ').Take(3).Select(p => LetrasENumeros(p, 3)));
        var partes = new[] { codigo, cor, LetrasENumeros(variacao.Tamanho.ParaBusca(), 6) };
        var baseSku = string.Join('-', partes.Where(p => p.Length > 0));

        var sku = baseSku;
        for (var n = 2; !usados.Add(sku); n++) sku = $"{baseSku}-{n}";
        return sku;
    }

    private static string LetrasENumeros(string texto, int maximo) =>
        new(texto.Where(char.IsAsciiLetterOrDigit).Take(maximo).Select(char.ToUpperInvariant).ToArray());

    private static string? Repetido(IEnumerable<string> valores) =>
        valores.GroupBy(v => v).FirstOrDefault(g => g.Count() > 1)?.Key;

    public async Task<ProdutoDto> AdicionarFotoAsync(int id, byte[] conteudo, byte[] miniatura)
    {
        if (conteudo.Length > TamanhoMaximoFoto || miniatura.Length > TamanhoMaximoMiniatura)
            throw new RegraNegocioException("A foto deve ter no máximo 1 MB, e a miniatura, 150 KB.");

        const string formatoInvalido = "A foto deve ser uma imagem PNG, JPG ou WebP.";
        var tipo = Imagem.IdentificarTipo(conteudo) ?? throw new RegraNegocioException(formatoInvalido);
        var tipoMiniatura = Imagem.IdentificarTipo(miniatura) ?? throw new RegraNegocioException(formatoInvalido);

        var produto = await BuscarAsync(id);
        if (produto.Fotos.Count >= MaximoFotos)
            throw new RegraNegocioException($"Cada produto pode ter no máximo {MaximoFotos} fotos.");

        var fotoId = Guid.NewGuid();
        await produtos.AdicionarFotoAsync(new ProdutoFoto
        {
            Id = fotoId,
            ProdutoId = id,
            Ordem = produto.Fotos.Count == 0 ? 0 : produto.Fotos.Max(f => f.Ordem) + 1,
            Arquivo = new ProdutoFotoArquivo
            {
                Id = fotoId,
                Conteudo = conteudo,
                TipoConteudo = tipo,
                Miniatura = miniatura,
                TipoMiniatura = tipoMiniatura
            }
        });
        await produtos.SalvarAsync();
        return await ParaDtoAsync(produto);
    }

    public async Task<ProdutoDto> OrdenarFotosAsync(int id, List<Guid> fotos)
    {
        var produto = await BuscarAsync(id);
        if (fotos.Count != produto.Fotos.Count || !produto.Fotos.All(f => fotos.Contains(f.Id)))
            throw new RegraNegocioException("As fotos do produto mudaram. Atualize a página e tente de novo.");

        foreach (var foto in produto.Fotos) foto.Ordem = fotos.IndexOf(foto.Id);
        await produtos.SalvarAsync();
        return await ParaDtoAsync(produto);
    }

    public async Task<ProdutoDto> RemoverFotoAsync(int id, Guid fotoId)
    {
        var produto = await BuscarAsync(id);
        var foto = produto.Fotos.Find(f => f.Id == fotoId) ?? throw new NaoEncontradoException("Foto não encontrada.");
        produto.Fotos.Remove(foto);
        produtos.RemoverFoto(foto);
        await produtos.SalvarAsync();
        return await ParaDtoAsync(produto);
    }

    public async Task<FotoArquivo> ObterFotoAsync(Guid id, bool miniatura) =>
        await produtos.ObterFotoAsync(id, miniatura) ?? throw new NaoEncontradoException("Foto não encontrada.");

    private async Task<Produto> BuscarAsync(int id) =>
        await produtos.ObterPorIdAsync(id) ?? throw new NaoEncontradoException("Produto não encontrado.");

    private async Task<ProdutoDto> ParaDtoAsync(Produto p)
    {
        var estoques = await produtos.ObterEstoquesAsync(p.Id);
        return new ProdutoDto(
            p.Id, p.Codigo, p.Nome, p.Descricao, p.CategoriaId, p.Categoria.Nome, p.FornecedorId, p.Fornecedor?.Nome,
            p.PrecoVenda, p.ExibirNoCatalogo, p.Ativo,
            p.Variacoes.Select(v =>
            {
                var (estoque, temHistorico) = estoques.GetValueOrDefault(v.Id);
                return new VariacaoDto(v.Id, v.Tamanho, v.Cor, v.Sku, v.CodigoBarras, v.Ativo, estoque, temHistorico);
            }).ToList(),
            p.Fotos.OrderBy(f => f.Ordem).Select(f => f.Id).ToList());
    }
}
