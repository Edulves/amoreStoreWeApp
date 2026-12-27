namespace Loja.Api.Models.Entities;

/// <summary>Dados da foto, sem as imagens. O id aleatório vai na URL pública, que assim não pode ser adivinhada.</summary>
public class ProdutoFoto
{
    public Guid Id { get; set; }
    public int ProdutoId { get; set; }

    /// <summary>A partir de 0. A primeira foto é a capa.</summary>
    public int Ordem { get; set; }
    public ProdutoFotoArquivo Arquivo { get; set; } = null!;
}

/// <summary>Imagens da foto. Fica na mesma tabela, mas só é lida quando pedida: as listas não carregam as imagens.</summary>
public class ProdutoFotoArquivo
{
    public Guid Id { get; set; }
    public byte[] Conteudo { get; set; } = [];
    public string TipoConteudo { get; set; } = string.Empty;
    public byte[] Miniatura { get; set; } = [];
    public string TipoMiniatura { get; set; } = string.Empty;
}
