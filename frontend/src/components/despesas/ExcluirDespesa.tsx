import { useState } from 'react'
import { mensagemDeErro } from '../../api/client'
import { useExcluirDespesa } from '../../hooks/useDespesas'
import type { Despesa } from '../../types/despesas'

/** A exclusão é definitiva, por isso pede confirmação. */
export function ExcluirDespesa({ despesa, aoExcluir }: { despesa: Despesa; aoExcluir: () => void }) {
  const excluir = useExcluirDespesa(despesa.id)
  const [confirmando, setConfirmando] = useState(false)

  return (
    <section className="painel__secao">
      <h3>Excluir despesa</h3>
      <p>Para despesas registradas por engano ou em duplicidade. Não pode ser desfeito.</p>
      {excluir.error && (
        <p className="aviso aviso--erro" role="alert">
          {mensagemDeErro(excluir.error, 'Não foi possível excluir a despesa.')}
        </p>
      )}
      <div className="formulario__acoes">
        {confirmando ? (
          <>
            <button
              type="button"
              className="botao"
              autoFocus
              disabled={excluir.isPending}
              onClick={() => excluir.mutate(undefined, { onSuccess: aoExcluir })}
            >
              {excluir.isPending ? 'Excluindo…' : 'Confirmar exclusão'}
            </button>
            <button type="button" className="botao botao--secundario" onClick={() => setConfirmando(false)}>
              Manter despesa
            </button>
          </>
        ) : (
          <button type="button" className="botao botao--secundario" onClick={() => setConfirmando(true)}>
            Excluir despesa
          </button>
        )}
      </div>
    </section>
  )
}
