import { LayoutDashboard, Building2, Syringe, Users, Activity, Settings, HeartPulse, Map } from 'lucide-react';
import { NavLink } from 'react-router-dom'; 
import { GitBranch } from 'lucide-react';


export const Sidebar = () => {
  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' }, 
    { label: 'Mapa', icon: Map, path: '/mapa' },
    { label: 'Hospitais', icon: Building2, path: '/hospitais' },
    { label: 'Comparação', icon: GitBranch, path: '/comparacao' },
    { label: 'Vacinação', icon: Syringe, path: '/vacinacao' },
    { label: 'Profissionais', icon: Users, path: '/profissionais' },
    { label: 'Doenças', icon: Activity, path: '/doencas' },
  ];

  return (
    <aside className="w-64 bg-[#0d1527] min-h-screen p-4 flex flex-col border-r border-slate-800 shrink-0">
      <div className="flex items-center gap-3 px-2 py-4 mb-6">
        <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-lg shadow-blue-500/20 flex items-center justify-center shrink-0">
          <HeartPulse className="w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-base font-bold text-white leading-tight tracking-wide">
            SUS <span className="text-blue-400">Analytics</span>
          </h1>
          <span className="text-[11px] text-slate-400 font-medium">
            Painel de Saúde Pública
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 flex flex-col">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                isActive
                  ? 'text-white bg-blue-600 shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}

        <div className="mt-auto pt-4">
          <NavLink
            to="/configuracoes"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                isActive
                  ? 'text-white bg-blue-600 shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`
            }
          >
            <Settings className="w-5 h-5" />
            <span>Configurações</span>
          </NavLink>
        </div>
      </nav>
    </aside>
  );
};