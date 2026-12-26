import { useEffect, useState } from 'react'

/** Devolve o valor só depois de ele parar de mudar, para não consultar a API a cada tecla. */
export function useValorAdiado<T>(valor: T, ms = 300): T {
  const [adiado, setAdiado] = useState(valor)

  useEffect(() => {
    const espera = setTimeout(() => setAdiado(valor), ms)
    return () => clearTimeout(espera)
  }, [valor, ms])

  return adiado
}
