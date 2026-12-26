import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { RotaProtegida } from './auth/RotaProtegida'
import { Layout } from './components/Layout'
import CategoriasPage from './pages/CategoriasPage'
import ClientesPage from './pages/ClientesPage'
import DashboardPage from './pages/DashboardPage'
import EmpresaPage from './pages/EmpresaPage'
import FornecedoresPage from './pages/FornecedoresPage'
import LoginPage from './pages/LoginPage'
import MinhaContaPage from './pages/MinhaContaPage'
import UsuariosPage from './pages/UsuariosPage'

const consultas = new QueryClient({ defaultOptions: { queries: { retry: 1 } } })

export default function App() {
  return (
    <QueryClientProvider client={consultas}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RotaProtegida />}>
              <Route element={<Layout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/minha-conta" element={<MinhaContaPage />} />
                <Route path="/clientes" element={<ClientesPage />} />
                <Route element={<RotaProtegida perfis={['Admin', 'Gerente']} />}>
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
      </BrowserRouter>
    </QueryClientProvider>
  )
}
