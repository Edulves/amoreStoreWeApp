namespace Loja.Api.Models.Entities;

/// <summary>Imagem da logo, em tabela separada para não ser lida toda vez que os dados da loja são consultados.</summary>
public class EmpresaLogo
{
    public int EmpresaId { get; set; } = Empresa.IdUnico;
    public byte[] Conteudo { get; set; } = [];
    public string TipoConteudo { get; set; } = string.Empty;
}
