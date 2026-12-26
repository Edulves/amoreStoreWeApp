import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'

interface Props {
  titulo: string
  aoFechar: () => void
  children: ReactNode
}

/** Painel lateral modal. O <dialog> nativo cuida do foco preso, da tecla Esc e do fundo inerte. */
export function Painel({ titulo, aoFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const idTitulo = useId()

  useLayoutEffect(() => {
    const dialogo = ref.current!
    dialogo.showModal()
    dialogo.querySelector<HTMLElement>('input, select')?.focus()
    return () => dialogo.close() // devolve o foco a quem abriu o painel
  }, [])

  return (
    <dialog
      ref={ref}
      className="painel"
      aria-labelledby={idTitulo}
      // O evento é assíncrono: no StrictMode ele chega depois de o painel já ter sido reaberto
      onClose={() => !ref.current?.open && aoFechar()}
    >
      <header className="painel__topo">
        <h2 id={idTitulo}>{titulo}</h2>
        <button type="button" className="botao botao--texto" onClick={aoFechar}>
          Fechar
        </button>
      </header>
      {children}
    </dialog>
  )
}
