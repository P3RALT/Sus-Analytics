// ARQUIVO: src/components/layout/Header.tsx
// OBJETIVO: Barra superior com campo de busca rápida e perfil/status.
// ==============================================================================

import React from 'react';
import { Search, Bell, User } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
      {/* Input de Pesquisa Global */}
      <div className="relative w-96">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Pesquisar hospital, cidade ou vacina..."
          className="w-full pl-9 pr-4 py-2 text-sm bg-slate-100 rounded-lg border border-transparent focus:bg-white focus:border-blue-500 focus:outline-none transition-all"
        />
      </div>

      {/* Ações e Usuário */}
      <div className="flex items-center gap-4">
        <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="w-2 h-2 bg-blue-600 rounded-full absolute top-2 right-2" />
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="w-9 h-9 bg-slate-200 rounded-full flex items-center justify-center text-slate-700">
            <User className="w-5 h-5" />
          </div>
          <div className="text-sm">
            <p className="font-medium text-slate-800 leading-none">Visitante</p>
            <p className="text-xs text-slate-500">Acesso Público</p>
          </div>
        </div>
      </div>
    </header>
  );
};