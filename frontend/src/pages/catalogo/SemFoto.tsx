import simbolo from '../../assets/logo-simbolo.svg'

/** Ocupa o lugar da foto enquanto a peça não tem uma. */
export function SemFoto() {
  return (
    <span className="sem-foto">
      <img src={simbolo} alt="" />
      Foto em breve
    </span>
  )
}
