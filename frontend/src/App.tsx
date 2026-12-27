import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

// Carregadas em separado: o cliente do catálogo não baixa as telas da equipe
const AreaEquipe = lazy(() => import('./AreaEquipe'))
const Catalogo = lazy(() => import('./pages/catalogo/Catalogo'))

const consultas = new QueryClient({ defaultOptions: { queries: { retry: 1 } } })

export default function App() {
  return (
    <QueryClientProvider client={consultas}>
      <BrowserRouter>
        <Suspense fallback={<div className="tela-carregando">Carregando…</div>}>
          <Routes>
            <Route path="/catalogo/*" element={<Catalogo />} />
            <Route path="*" element={<AreaEquipe />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
