import { useState } from 'react'
import { useSugestoesGrade } from '../../hooks/useProdutos'
import { paraBusca } from '../../utils/textosFormulario'
import { Campo } from '../Campo'

const tamanhosPadrao = ['PP', 'P', 'M', 'G', 'GG', '36', '38', '40', '42', '44', '46']
const coresPadrao = ['Preto', 'Branco', 'Bege', 'Azul', 'Vermelho', 'Verde', 'Rosa']

interface Combinacao {
  tamanho: string
  cor: string
}

/** "P, M, m," vira ["P", "M"]. */
function separar(texto: string): string[] {
  const vistos = new Set<string>()
  return texto
    .split(',')
    .map((t) => t.trim())
    .filter((t) => t && !vistos.has(paraBusca(t)) && vistos.add(paraBusca(t)))
}

/** Gera todas as combinações dos tamanhos e das cores escolhidos. */
export function MontarGrade({ aoAdicionar }: { aoAdicionar: (combinacoes: Combinacao[]) => void }) {
  const { data: usados } = useSugestoesGrade()
  const [tamanhos, setTamanhos] = useState('')
  const [cores, setCores] = useState('')
  const total = Math.max(1, separar(tamanhos).length) * Math.max(1, separar(cores).length)

  function adicionar() {
    const ts = separar(tamanhos)
    const cs = separar(cores)
    aoAdicionar((cs.length ? cs : ['Única']).flatMap((cor) =>
      (ts.length ? ts : ['Único']).map((tamanho) => ({ tamanho, cor })),
    ))
    setTamanhos('')
    setCores('')
  }

  return (
    <div className="grade">
      <Lista
        rotulo="Tamanhos"
        dica="Separe por vírgula. Vazio vira tamanho Único."
        texto={tamanhos}
        sugestoes={[...tamanhosPadrao, ...(usados?.tamanhos ?? [])]}
        aoMudar={setTamanhos}
      />
      <Lista
        rotulo="Cores"
        dica="Separe por vírgula. Vazio vira cor Única."
        texto={cores}
        sugestoes={[...(usados?.cores ?? []), ...coresPadrao]}
        aoMudar={setCores}
      />
      <button type="button" className="botao botao--secundario" onClick={adicionar}>
        {total === 1 ? 'Adicionar 1 combinação' : `Adicionar ${total} combinações`}
      </button>
    </div>
  )
}

interface PropsLista {
  rotulo: string
  dica: string
  texto: string
  sugestoes: string[]
  aoMudar: (texto: string) => void
}

function Lista({ rotulo, dica, texto, sugestoes, aoMudar }: PropsLista) {
  const escolhidos = separar(texto)
  const estaEscolhido = (s: string) => escolhidos.some((e) => paraBusca(e) === paraBusca(s))

  function alternar(s: string) {
    const novos = estaEscolhido(s) ? escolhidos.filter((e) => paraBusca(e) !== paraBusca(s)) : [...escolhidos, s]
    aoMudar(novos.join(', '))
  }

  return (
    <div className="campo">
      <Campo
        rotulo={rotulo}
        dica={dica}
        value={texto}
        onChange={(e) => aoMudar(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} // não salva o produto antes da hora
      />
      <div className="grade__sugestoes" role="group" aria-label={`Sugestões de ${rotulo.toLowerCase()}`}>
        {separar(sugestoes.join(',')).slice(0, 24).map((s) => (
          <button key={s} type="button" aria-pressed={estaEscolhido(s)} onClick={() => alternar(s)}>
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}
