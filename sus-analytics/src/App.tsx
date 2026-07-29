import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { HospitaisPage } from './pages/HospitaisPage';
import { MapaPage } from './pages/MapaPage';
import { ComparacaoPage } from './pages/ComparacaoPage';

import 'leaflet/dist/leaflet.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            {/* Rota raiz aponta para Dashboard */}
            <Route index element={<Dashboard />} />
            {/* Rotas explícitas */}
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="mapa" element={<MapaPage />} />
            <Route path="hospitais" element={<HospitaisPage />} />
            <Route path="comparacao" element={<ComparacaoPage />} />
            <Route path="vacinacao" element={<div className="text-slate-800 font-bold">Página de Vacinação</div>} />
            <Route path="profissionais" element={<div className="text-slate-800 font-bold">Página de Profissionais</div>} />
            <Route path="doencas" element={<div className="text-slate-800 font-bold">Página de Doenças</div>} />
            <Route path="configuracoes" element={<div className="text-slate-800 font-bold">Página de Configurações</div>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;