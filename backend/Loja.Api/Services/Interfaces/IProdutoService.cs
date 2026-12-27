using Loja.Api.Models.DTOs.Comum;
using Loja.Api.Models.DTOs.Produtos;

namespace Loja.Api.Services.Interfaces;

public interface IProdutoService
{
    Task<ResultadoPaginado<ProdutoResumoDto>> ListarAsync(FiltroProdutos filtro);
    /// <param name="verFornecedor">Falso para o Vendedor: compras e fornecedores são assunto da gerência.</param>
    Task<ProdutoDto> ObterAsync(int id, bool verFornecedor);
    Task<SugestoesGradeDto> SugestoesGradeAsync();
    Task<ProdutoDto> CriarAsync(SalvarProdutoRequest request);
    Task<ProdutoDto> AtualizarAsync(int id, SalvarProdutoRequest request);
    Task<ProdutoDto> AdicionarFotoAsync(int id, byte[] conteudo, byte[] miniatura);
    /// <param name="fotos">Ids de todas as fotos do produto, na nova ordem. A primeira vira a capa.</param>
    Task<ProdutoDto> OrdenarFotosAsync(int id, List<Guid> fotos);
    Task<ProdutoDto> RemoverFotoAsync(int id, Guid fotoId);
    Task<FotoArquivo> ObterFotoAsync(Guid id, bool miniatura);
}
