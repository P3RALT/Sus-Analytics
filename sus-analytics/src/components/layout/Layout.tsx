// ARQUIVO: src/components/layout/Layout.tsx
// OBJETIVO: Wrapper que combina a Sidebar, Header e a área de conteúdo dinâmico.
// ==============================================================================

import React from 'react';
import { Outlet } from 'react-router-dom'; // O Outlet renderiza a rota filha atual
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export const Layout: React.FC = () => {
  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Menu Lateral Fixo */}
      <Sidebar />

      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col">
        <Header />

        {/* O Outlet é onde as páginas (Dashboard, Hospitais, etc) serão exibidas */}
        <main className="flex-1 p-6 overflow-auto">
        <Outlet /> {/* Isso renderiza a rota filha (ex: HospitaisPage) */}
        </main>
      </div>
    </div>
  );
};