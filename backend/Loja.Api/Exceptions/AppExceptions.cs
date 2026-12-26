namespace Loja.Api.Exceptions;

/// <summary>Erro de regra de negócio (HTTP 400).</summary>
public class RegraNegocioException(string mensagem) : Exception(mensagem);

/// <summary>Credenciais ou sessão inválidas (HTTP 401).</summary>
public class NaoAutorizadoException(string mensagem) : Exception(mensagem);

/// <summary>Registro já existente (HTTP 409).</summary>
public class ConflitoException(string mensagem) : Exception(mensagem);

/// <summary>Registro não encontrado (HTTP 404).</summary>
public class NaoEncontradoException(string mensagem) : Exception(mensagem);
