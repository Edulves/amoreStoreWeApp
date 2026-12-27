import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import logoSimbolo from '../assets/logo-simbolo.svg'
import { useAuth } from '../auth/AuthContext'
import { useEmpresa } from '../hooks/useEmpresa'
import type { Perfil } from '../types/auth'
import { MarcaLoja } from './MarcaLoja'
import './Layout.css'

/** Itens do menu. As próximas etapas acrescentam os seus aqui. */
const itens: { para: string; texto: string; perfis?: Perfil[] }[] = [
  { para: '/', texto: 'Início' },
  { para: '/vendas', texto: 'Vendas' },
  { para: '/produtos', texto: 'Produtos' },
  { para: '/estoque', texto: 'Estoque' },
  { para: '/compras', texto: 'Compras', perfis: ['Admin', 'Gerente'] },
  { para: '/despesas', texto: 'Despesas', perfis: ['Admin', 'Gerente'] },
  { para: '/clientes', texto: 'Clientes' },
  { para: '/fornecedores', texto: 'Fornecedores', perfis: ['Admin', 'Gerente'] },
  { para: '/categorias', texto: 'Categorias', perfis: ['Admin', 'Gerente'] },
  { para: '/usuarios', texto: 'Usuários', perfis: ['Admin'] },
  { para: '/empresa', texto: 'Dados da loja', perfis: ['Admin'] },
]

export function Layout() {
  const { usuario, logout } = useAuth()
  const { data: empresa } = useEmpresa()
  const [menuAberto, setMenuAberto] = useState(false)

  if (!usuario) return null
  const fecharMenu = () => setMenuAberto(false)
  const visiveis = itens.filter((item) => !item.perfis || item.perfis.includes(usuario.perfil))

  return (
    <div className="layout">
      <a className="layout__pular" href="#conteudo">
        Ir para o conteúdo
      </a>

      <header className="layout__topo">
        <img src={logoSimbolo} alt={empresa?.nome || 'Amore Store'} width={425} height={111} />
        <button type="button" aria-expanded={menuAberto} aria-controls="menu" onClick={() => setMenuAberto((v) => !v)}>
          {menuAberto ? 'Fechar' : 'Menu'}
        </button>
      </header>

      <div
        id="menu"
        className={menuAberto ? 'menu menu--aberto' : 'menu'}
        onKeyDown={(e) => e.key === 'Escape' && fecharMenu()}
      >
        <MarcaLoja
          nome={empresa?.nome ?? ''}
          cidade={empresa?.cidade}
          uf={empresa?.uf}
          logoUrl={empresa?.logoUrl}
        />

        <nav aria-label="Principal">
          {visiveis.map((item) => (
            <NavLink key={item.para} to={item.para} end={item.para === '/'} onClick={fecharMenu}>
              {item.texto}
            </NavLink>
          ))}
          <a href="/catalogo" target="_blank" rel="noreferrer" onClick={fecharMenu}>
            Ver catálogo<span className="so-leitor"> (abre em outra aba)</span>
          </a>
        </nav>

        <div className="menu__conta">
          <NavLink to="/minha-conta" onClick={fecharMenu}>
            <span className="menu__nome">{usuario.nome}</span>
            <span className="menu__detalhe">Minha conta</span>
          </NavLink>
          <button type="button" onClick={logout}>
            Sair
          </button>
        </div>
      </div>

      {menuAberto && <div className="layout__sombra" onClick={fecharMenu} />}

      <main id="conteudo" className="layout__conteudo" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
