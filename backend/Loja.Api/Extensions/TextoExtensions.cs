namespace Loja.Api.Extensions;

/// <summary>Padroniza textos recebidos da API antes de gravar ou pesquisar.</summary>
public static class TextoExtensions
{
    /// <summary>Remove espaços das pontas; texto vazio vira nulo.</summary>
    public static string? Limpar(this string? valor) => string.IsNullOrWhiteSpace(valor) ? null : valor.Trim();

    public static string? SoDigitos(this string? valor)
    {
        var digitos = new string((valor ?? "").Where(char.IsAsciiDigit).ToArray());
        return digitos.Length == 0 ? null : digitos;
    }

    // Tabela própria porque string.Normalize não separa os acentos no modo InvariantGlobalization (sem libicu)
    private const string ComAcento = "áàâãäåéèêëíìîïóòôõöúùûüýÿçñ";
    private const string SemAcento = "aaaaaaeeeeiiiiooooouuuuyycn";

    /// <summary>
    /// Minúsculas, sem acentos e com espaços simples: "  Calça  Jeans" vira "calca jeans".
    /// Fica gravado em coluna própria porque a extensão "unaccent" do PostgreSQL exigiria criar algo além de tabelas.
    /// </summary>
    public static string ParaBusca(this string valor)
    {
        var letras = valor.ToLowerInvariant()
            .Where(c => c is not (>= '\u0300' and <= '\u036F')) // acento digitado como caractere separado da letra
            .Select(c => ComAcento.IndexOf(c) is var i and >= 0 ? SemAcento[i] : c);
        var palavras = new string(letras.ToArray()).Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        return string.Join(' ', palavras);
    }

    /// <summary>Separa a pesquisa em palavras já no formato de <see cref="ParaBusca"/>.</summary>
    public static string[] Palavras(this string? busca) =>
        (busca ?? "").ParaBusca().Split(' ', StringSplitOptions.RemoveEmptyEntries);
}
