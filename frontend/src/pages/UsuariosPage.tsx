import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { ErroConsulta } from '../components/ErroConsulta'
import { Pagina } from '../components/Pagina'
import { Painel } from '../components/Painel'
import { EditarUsuario, NovoUsuario } from '../components/usuarios/FormulariosUsuario'
import { RedefinirSenha } from '../components/usuarios/RedefinirSenha'
import { useUsuarios } from '../hooks/useUsuarios'
import type { UsuarioDetalhe } from '../types/usuario'
import { formatarDataHora } from '../utils/formatos'
import '../components/Tabela.css'

type PainelAberto = { tipo: 'novo' } | { tipo: 'editar'; usuario: UsuarioDetalhe } | null

export default function UsuariosPage() {
  const { usuario: logado } = useAuth()
  const { data: usuarios, isPending, error, refetch } = useUsuarios()
  const [painel, setPainel] = useState<PainelAberto>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  function abrir(novo: PainelAberto) {
    setAviso(null)
    setPainel(novo)
  }

  function concluir(mensagem: string) {
    setPainel(null)
    setAviso(mensagem)
  }

  return (
    <Pagina
      titulo="Usuários"
      descricao="Quem pode entrar no sistema e o que cada pessoa pode fazer."
      acao={
        <button type="button" className="botao" onClick={() => abrir({ tipo: 'novo' })}>
          Criar usuário
        </button>
      }
    >
      {aviso && (
        <p className="aviso" role="status">
          {aviso}
        </p>
      )}

      {isPending && <p>Carregando usuários…</p>}

      {error && <ErroConsulta erro={error} mensagem="Não foi possível carregar os usuários." tentarDeNovo={refetch} />}

      {usuarios && (
        <table className="tabela">
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">Perfil</th>
              <th scope="col" className="tabela__opcional">
                Último acesso
              </th>
              <th scope="col">
                <span className="so-leitor">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className={u.ativo ? undefined : 'tabela__desativado'}>
                <td>
                  <span className="tabela__nome">
                    {u.nome}
                    {u.id === logado?.id && ' (você)'}
                  </span>
                  <span className="tabela__detalhe">{u.email}</span>
                </td>
                <td>
                  {u.perfil}
                  {!u.ativo && <span className="tabela__situacao">Desativado</span>}
                </td>
                <td className="tabela__numero tabela__opcional">
                  {u.ultimoLoginEm ? formatarDataHora(u.ultimoLoginEm) : 'Nunca entrou'}
                </td>
                <td>
                  <button
                    type="button"
                    className="botao botao--texto"
                    aria-label={`Editar ${u.nome}`}
                    onClick={() => abrir({ tipo: 'editar', usuario: u })}
                  >
                    Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {painel?.tipo === 'novo' && (
        <Painel titulo="Criar usuário" aoFechar={() => setPainel(null)}>
          <NovoUsuario aoSalvar={(u) => concluir(`Usuário ${u.nome} criado.`)} />
        </Painel>
      )}

      {painel?.tipo === 'editar' && (
        <Painel titulo={`Editar ${painel.usuario.nome}`} aoFechar={() => setPainel(null)}>
          <EditarUsuario
            usuario={painel.usuario}
            ehVoce={painel.usuario.id === logado?.id}
            aoSalvar={(u) => concluir(`Alterações de ${u.nome} salvas.`)}
          />
          {painel.usuario.id !== logado?.id && (
            <RedefinirSenha
              usuario={painel.usuario}
              aoSalvar={() => concluir(`Senha de ${painel.usuario.nome} redefinida.`)}
            />
          )}
        </Painel>
      )}
    </Pagina>
  )
}
