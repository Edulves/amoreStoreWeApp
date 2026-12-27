import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { RotaProtegida } from './auth/RotaProtegida'
import { Layout } from './components/Layout'
import CategoriasDespesaPage from './pages/CategoriasDespesaPage'
import CategoriasPage from './pages/CategoriasPage'
import ClientesPage from './pages/ClientesPage'
import CompraPage from './pages/CompraPage'
import ComprasPage from './pages/ComprasPage'
import DashboardPage from './pages/DashboardPage'
import DespesasPage from './pages/DespesasPage'
import EmpresaPage from './pages/EmpresaPage'
import EstoquePage from './pages/EstoquePage'
import FornecedoresPage from './pages/FornecedoresPage'
import LoginPage from './pages/LoginPage'
import MinhaContaPage from './pages/MinhaContaPage'
import ProdutoPage from './pages/ProdutoPage'
import ProdutosPage from './pages/ProdutosPage'
import UsuariosPage from './pages/UsuariosPage'
import VendaPage from './pages/VendaPage'
import VendasPage from './pages/VendasPage'

/** Telas da equipe, todas com login. */
export default function AreaEquipe() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RotaProtegida />}>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/minha-conta" element={<MinhaContaPage />} />
            <Route path="/vendas" element={<VendasPage />} />
            <Route path="/vendas/nova" element={<VendaPage />} />
            <Route path="/vendas/:id" element={<VendaPage />} />
            <Route path="/clientes" element={<ClientesPage />} />
            <Route path="/produtos" element={<ProdutosPage />} />
            <Route path="/produtos/:id" element={<ProdutoPage />} />
            <Route path="/estoque" element={<EstoquePage />} />
            <Route element={<RotaProtegida perfis={['Admin', 'Gerente']} />}>
              <Route path="/produtos/novo" element={<ProdutoPage />} />
              <Route path="/compras" element={<ComprasPage />} />
              <Route path="/compras/nova" element={<CompraPage />} />
              <Route path="/compras/:id" element={<CompraPage />} />
              <Route path="/despesas" element={<DespesasPage />} />
              <Route path="/despesas/categorias" element={<CategoriasDespesaPage />} />
              <Route path="/fornecedores" element={<FornecedoresPage />} />
              <Route path="/categorias" element={<CategoriasPage />} />
            </Route>
            <Route element={<RotaProtegida perfis={['Admin']} />}>
              <Route path="/usuarios" element={<UsuariosPage />} />
              <Route path="/empresa" element={<EmpresaPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
