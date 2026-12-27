import { useForm, useWatch } from 'react-hook-form'
import { useAjustarEstoque, useSaldosCompra } from '../../hooks/useEstoque'
import type { Peca, SaldoCompra, TipoAjuste } from '../../types/estoque'
import { aplicarErros } from '../../utils/errosFormulario'
import { contar, formatarData } from '../../utils/formatos'
import { Campo, CampoSelecao } from '../Campo'
import { ErroConsulta } from '../ErroConsulta'

/** O que a pessoa escolhe na tela: a contagem pode tirar ou devolver peças. */
const opcoes = {
  perda: { texto: 'Perda ou extravio', tipo: 'Perda', entrada: false },
  defeito: { texto: 'Peça com defeito', tipo: 'Defeito', entrada: false },
  faltando: { texto: 'Contagem: faltam peças', tipo: 'Contagem', entrada: false },
  sobrando: { texto: 'Contagem: há peças a mais', tipo: 'Contagem', entrada: true },
} satisfies Record<string, { texto: string; tipo: TipoAjuste; entrada: boolean }>

interface Formulario {
  opcao: keyof typeof opcoes
  quantidade: string
  compraItemId: string
  motivo: string
}

interface Props {
  peca: Peca
  aoSalvar: (p: Peca) => void
}

export function FormularioAjuste({ peca, aoSalvar }: Props) {
  const { data: saldos, error, refetch } = useSaldosCompra(peca.variacaoId)
  const ajustar = useAjustarEstoque()
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Formulario>({ defaultValues: { opcao: 'perda', quantidade: '1', compraItemId: '', motivo: '' } })
  const { entrada } = opcoes[useWatch({ control, name: 'opcao' })]

  if (error) return <ErroConsulta erro={error} mensagem="Não foi possível carregar as compras da peça." tentarDeNovo={refetch} />
  if (!saldos) return <p>Carregando…</p>
  if (saldos.length === 0) return <p>Esta peça ainda não entrou no estoque. Registre a primeira entrada em Compras.</p>

  /** Quantas peças a compra pode devolver (entrada) ou ceder (saída). */
  const limite = (s: SaldoCompra) => (entrada ? s.quantidade - s.quantidadeRestante - s.vendidas : s.quantidadeRestante)
  const disponiveis = saldos.filter((s) => limite(s) > 0)

  const salvar = handleSubmit(async (dados) => {
    const { tipo, entrada } = opcoes[dados.opcao]
    try {
      aoSalvar(
        await ajustar.mutateAsync({
          variacaoId: peca.variacaoId,
          tipo,
          quantidade: Number(dados.quantidade) * (entrada ? 1 : -1),
          compraItemId: dados.compraItemId ? Number(dados.compraItemId) : null,
          motivo: dados.motivo.trim(),
        }),
      )
    } catch (erro) {
      aplicarErros(erro, ['quantidade', 'compraItemId', 'motivo'], setError)
    }
  })

  return (
    <form className="formulario" onSubmit={salvar} noValidate autoComplete="off">
      <p style={{ margin: 0 }}>
        Em estoque: <strong>{saldos.reduce((soma, s) => soma + s.quantidadeRestante, 0)}</strong>
      </p>
      <CampoSelecao
        rotulo="O que aconteceu"
        {...register('opcao', { onChange: () => setValue('compraItemId', '') })}
      >
        {Object.entries(opcoes).map(([valor, { texto }]) => (
          <option key={valor} value={valor}>
            {texto}
          </option>
        ))}
      </CampoSelecao>

      {disponiveis.length === 0 ? (
        <p className="aviso aviso--erro">
          {entrada
            ? 'Nenhuma peça saiu das compras sem ser por venda. Para peças a mais, registre uma compra; para devolver uma peça vendida, cancele a venda.'
            : 'Não há peças em estoque para retirar.'}
        </p>
      ) : (
        <>
          <Campo
            rotulo="Quantidade"
            colunas={2}
            inputMode="numeric"
            erro={errors.quantidade?.message}
            {...register('quantidade', {
              validate: (v) => (/^\d{1,6}$/.test(v.trim()) && Number(v) > 0) || 'Informe a quantidade.',
            })}
          />
          <CampoSelecao
            rotulo={entrada ? 'Volta para a compra' : 'Sai da compra'}
            colunas={4}
            erro={errors.compraItemId?.message}
            {...register('compraItemId', { validate: (v) => !entrada || v !== '' || 'Escolha a compra.' })}
          >
            <option value="">{entrada ? 'Escolha…' : 'Mais antiga primeiro'}</option>
            {disponiveis.map((s) => (
              <option key={s.compraItemId} value={s.compraItemId}>
                {s.compraId}, de {formatarData(s.data)} (
                {entrada ? contar(limite(s), 'saiu', 'saíram') : contar(limite(s), 'resta', 'restam')})
              </option>
            ))}
          </CampoSelecao>
          <Campo
            rotulo="Motivo"
            maxLength={200}
            dica="Fica no histórico. Exemplo: mancha no tecido."
            erro={errors.motivo?.message}
            {...register('motivo', { validate: (v) => v.trim() !== '' || 'Informe o motivo do ajuste.' })}
          />
          {errors.root && (
            <p className="aviso aviso--erro" role="alert">
              {errors.root.message}
            </p>
          )}
          <div className="formulario__acoes">
            <button className="botao" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Salvando…' : 'Registrar ajuste'}
            </button>
          </div>
        </>
      )}
    </form>
  )
}
