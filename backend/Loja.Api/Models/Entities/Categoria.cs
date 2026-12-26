namespace Loja.Api.Models.Entities;

public class Categoria
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;

    /// <summary>Nome em minúsculas e sem acentos: impede "Calças" e "calcas" ao mesmo tempo.</summary>
    public string NomeBusca { get; set; } = string.Empty;
    public bool Ativo { get; set; } = true;
}
