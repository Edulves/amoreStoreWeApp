import { useRef, useState, type ChangeEvent } from 'react'
import { mensagemDeErro } from '../../api/client'
import { urlFoto, urlMiniatura } from '../../api/produtosApi'
import { useEnviarFoto, useOrdenarFotos, useRemoverFoto } from '../../hooks/useProdutos'
import type { Produto } from '../../types/produtos'
import { ErroImagem } from '../../utils/imagem'

const MAXIMO = 5

/** As fotos são gravadas na hora, sem depender do botão de salvar do formulário. */
export function FotosProduto({ produto }: { produto: Produto }) {
  const enviar = useEnviarFoto(produto.id)
  const ordenar = useOrdenarFotos(produto.id)
  const remover = useRemoverFoto(produto.id)
  const arquivoRef = useRef<HTMLInputElement>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const vagas = MAXIMO - produto.fotos.length

  async function executar(acao: () => Promise<unknown>) {
    setErro(null)
    setOcupado(true)
    try {
      await acao()
    } catch (e) {
      setErro(e instanceof ErroImagem ? e.message : mensagemDeErro(e, 'Não foi possível atualizar as fotos.'))
    } finally {
      setOcupado(false)
    }
  }

  function aoEscolher(e: ChangeEvent<HTMLInputElement>) {
    const arquivos = [...(e.target.files ?? [])]
    e.target.value = '' // permite escolher o mesmo arquivo de novo
    if (arquivos.length === 0) return
    void executar(async () => {
      // Uma de cada vez, para manter a ordem em que foram escolhidas
      for (const arquivo of arquivos.slice(0, vagas)) await enviar.mutateAsync(arquivo)
      if (arquivos.length > vagas)
        throw new ErroImagem(`Cada produto pode ter até ${MAXIMO} fotos: as que passaram disso não foram enviadas.`)
    })
  }

  return (
    <section className="fotos" aria-labelledby="titulo-fotos">
      <h2 id="titulo-fotos">Fotos</h2>
      {produto.fotos.length > 0 && (
        <ul className="fotos__lista">
          {produto.fotos.map((foto, i) => (
            <li key={foto}>
              <a href={urlFoto(foto)} target="_blank" rel="noreferrer">
                <img src={urlMiniatura(foto)} alt={`Ampliar a foto ${i + 1}`} />
              </a>
              {i === 0 ? (
                <span className="fotos__capa">Capa</span>
              ) : (
                <button
                  type="button"
                  className="botao botao--texto"
                  aria-label={`Usar a foto ${i + 1} como capa`}
                  disabled={ocupado}
                  onClick={() =>
                    executar(() => ordenar.mutateAsync([foto, ...produto.fotos.filter((outra) => outra !== foto)]))
                  }
                >
                  Usar como capa
                </button>
              )}
              <button
                type="button"
                className="botao botao--texto"
                aria-label={`Remover a foto ${i + 1}`}
                disabled={ocupado}
                onClick={() => window.confirm('Remover esta foto?') && executar(() => remover.mutateAsync(foto))}
              >
                Remover
              </button>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={arquivoRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        hidden
        aria-label="Escolher fotos"
        onChange={aoEscolher}
      />
      <button
        type="button"
        className="botao botao--secundario"
        disabled={ocupado || vagas <= 0}
        onClick={() => arquivoRef.current?.click()}
      >
        {enviar.isPending ? 'Enviando…' : 'Adicionar fotos'}
      </button>
      <p className="campo__dica">Até {MAXIMO} fotos em PNG, JPG ou WebP. A capa aparece nas listas e no catálogo.</p>
      {erro && (
        <p className="campo__erro" role="alert">
          {erro}
        </p>
      )}
    </section>
  )
}
