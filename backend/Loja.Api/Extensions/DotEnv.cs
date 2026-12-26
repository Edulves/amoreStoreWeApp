namespace Loja.Api.Extensions;

/// <summary>
/// Carrega um arquivo .env como variáveis de ambiente (formato CHAVE=valor).
/// Use "__" no nome para seções: ConnectionStrings__DefaultConnection vira ConnectionStrings:DefaultConnection.
/// Variáveis já definidas no ambiente têm prioridade sobre o arquivo.
/// </summary>
public static class DotEnv
{
    public static void Carregar(string caminho)
    {
        if (!File.Exists(caminho)) return;

        foreach (var bruta in File.ReadAllLines(caminho))
        {
            var linha = bruta.Trim('﻿', ' ', '\t', '\r');
            if (linha.Length == 0 || linha.StartsWith('#')) continue;

            var i = linha.IndexOf('=');
            if (i <= 0) continue;

            var chave = linha[..i].Trim();
            var valor = linha[(i + 1)..].Trim();
            if (valor.Length >= 2 && (valor[0] == '"' || valor[0] == '\'') && valor[^1] == valor[0])
                valor = valor[1..^1];

            // Valor vazio é ignorado para não sobrescrever o padrão do appsettings
            if (valor.Length > 0 && Environment.GetEnvironmentVariable(chave) is null)
                Environment.SetEnvironmentVariable(chave, valor);
        }
    }
}
