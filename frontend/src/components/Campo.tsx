import { useId, type ComponentProps, type ReactNode } from 'react'

interface Base {
  rotulo: string
  erro?: string
  dica?: string
  /** Colunas ocupadas na grade do formulário (de 1 a 6). O padrão é a linha inteira. */
  colunas?: 1 | 2 | 3 | 4 | 5 | 6
}

function Moldura({ id, rotulo, erro, dica, colunas = 6, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className="campo" style={{ gridColumn: `span ${colunas}` }}>
      <label htmlFor={id}>{rotulo}</label>
      {children}
      {dica && !erro && (
        <p id={`${id}-ajuda`} className="campo__dica">
          {dica}
        </p>
      )}
      {erro && (
        <p id={`${id}-ajuda`} className="campo__erro">
          {erro}
        </p>
      )}
    </div>
  )
}

export function Campo({ rotulo, erro, dica, colunas, ...input }: Base & ComponentProps<'input'>) {
  const id = useId()
  return (
    <Moldura {...{ id, rotulo, erro, dica, colunas }}>
      <input id={id} aria-invalid={!!erro} aria-describedby={erro || dica ? `${id}-ajuda` : undefined} {...input} />
    </Moldura>
  )
}

export function CampoSelecao({ rotulo, erro, dica, colunas, ...select }: Base & ComponentProps<'select'>) {
  const id = useId()
  return (
    <Moldura {...{ id, rotulo, erro, dica, colunas }}>
      <select id={id} aria-invalid={!!erro} aria-describedby={erro || dica ? `${id}-ajuda` : undefined} {...select} />
    </Moldura>
  )
}

export function CampoTexto({ rotulo, erro, dica, colunas, ...textarea }: Base & ComponentProps<'textarea'>) {
  const id = useId()
  return (
    <Moldura {...{ id, rotulo, erro, dica, colunas }}>
      <textarea
        id={id}
        rows={3}
        aria-invalid={!!erro}
        aria-describedby={erro || dica ? `${id}-ajuda` : undefined}
        {...textarea}
      />
    </Moldura>
  )
}
