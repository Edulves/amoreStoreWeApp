namespace Loja.Api.Validation;

public static class Imagem
{
    /// <summary>
    /// Confere os primeiros bytes: a extensão e o tipo informados pelo navegador podem ser falsos.
    /// Devolve nulo quando não é PNG, JPG nem WebP.
    /// </summary>
    public static string? IdentificarTipo(ReadOnlySpan<byte> b)
    {
        if (b.StartsWith((ReadOnlySpan<byte>)[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])) return "image/png";
        if (b.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF])) return "image/jpeg";
        if (b.Length >= 12 && b.StartsWith("RIFF"u8) && b[8..12].SequenceEqual("WEBP"u8)) return "image/webp";
        return null;
    }
}
