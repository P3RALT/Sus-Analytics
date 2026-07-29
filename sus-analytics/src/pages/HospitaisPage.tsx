import { useState } from 'react';
import { LocationSelector } from '../components/LocationSelector';
import { HospitaisFilters } from '../components/hospitais/HospitaisFilters';
import { HospitaisTable } from '../components/hospitais/HospitaisTable';
import { useHospitais } from '../hooks/useHospitais';
import { MapModal } from '../components/MapModal';
import type { Hospital } from '../types/hospital';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import {
  Calendar, Activity, DollarSign, ClipboardList, Microscope, Loader2
} from 'lucide-react';

export const HospitaisPage = () => {
  const [codigoIbge, setCodigoIbge] = useState<number | null>(null);
  const [cidadeNome, setCidadeNome] = useState('');
  const [estadoUF, setEstadoUF] = useState('');
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [mapHospital, setMapHospital] = useState<Hospital | null>(null);

  const { hospitais, loading, error, stats, loadingStats } = useHospitais({
    codigoIbge,
    cidadeNome,
    estadoUF,
  });

  const handleSelectCity = (codigo: number, nome: string, uf: string) => {
    setCodigoIbge(codigo);
    setCidadeNome(nome);
    setEstadoUF(uf);
    setFiltroTexto('');
    setFiltroTipo('');
  };

  const dadosFiltrados = hospitais.filter((h) => {
    const matchTexto = h.nome.toLowerCase().includes(filtroTexto.toLowerCase()) ||
                       h.cidade.toLowerCase().includes(filtroTexto.toLowerCase());
    const matchTipo = filtroTipo ? h.tipo === filtroTipo : true;
    return matchTexto && matchTipo;
  });

  const clearFilters = () => {
    setFiltroTexto('');
    setFiltroTipo('');
  };

  // Cores para gráfico de pizza
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#FF6B6B', '#A29BFE'];

  // Dados para o gráfico de distribuição de procedimentos
  const getProcedimentosDist = () => {
  if (!stats) return [];
  return [
    { name: 'Consultas', value: stats.consultas },
    { name: 'Exames', value: stats.exames },
    { name: 'Procedimentos', value: stats.procedimentos },
  ].filter(item => item.value > 0);
};

  return (
    <div className="p-6 bg-[#0a0f1e] min-h-screen text-slate-100">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Hospitais</h1>
        <span className="text-slate-400">
          {dadosFiltrados.length} {dadosFiltrados.length === 1 ? 'unidade' : 'unidades'}
        </span>
      </div>

      <LocationSelector onSelectCity={handleSelectCity} />

      {loading && (
        <div className="flex justify-center mt-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
          {error}
        </div>
      )}

      {!loading && !error && codigoIbge && (
        <>
          {/* ESTATÍSTICAS COM DADOS REAIS DO SIA */}
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-400" />
              Estatísticas do Município (SIA/SUS)
            </h2>

            {loadingStats ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            ) : stats ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
                  <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 uppercase font-medium">Consultas</span>
                      <Calendar className="w-4 h-4 text-blue-400" />
                    </div>
                    <div className="mt-2 text-xl font-bold text-white">
                      {stats.consultas.toLocaleString()}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">Total no mês</div>
                  </div>

                  <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 uppercase font-medium">Exames</span>
                      <Microscope className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className="mt-2 text-xl font-bold text-white">
                      {stats.exames.toLocaleString()}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">Total no mês</div>
                  </div>

                  <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 uppercase font-medium">Procedimentos</span>
                      <ClipboardList className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="mt-2 text-xl font-bold text-white">
                      {stats.procedimentos.toLocaleString()}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">Total no mês</div>
                  </div>

                  <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 uppercase font-medium">Gastos</span>
                      <DollarSign className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="mt-2 text-xl font-bold text-white">
                      R$ {stats.gastos.toLocaleString()}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">Total no mês</div>
                  </div>
                </div>

                {/* GRÁFICOS */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                  {/* Evolução mensal */}
                  {stats.serie && stats.serie.length > 0 && (
                    <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                      <h3 className="text-sm font-medium text-slate-300 mb-4">Evolução Mensal</h3>
                      <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={stats.serie}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                          <XAxis dataKey="mes" stroke="#94a3b8" fontSize={12} />
                          <YAxis stroke="#94a3b8" fontSize={12} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                            labelStyle={{ color: '#e2e8f0' }}
                            itemStyle={{ color: '#f1f5f9' }}
                          />
                          <Legend wrapperStyle={{ color: '#94a3b8' }} />
                          <Bar dataKey="consultas" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Consultas" />
                          <Bar dataKey="exames" fill="#22d3ee" radius={[4, 4, 0, 0]} name="Exames" />
                          <Bar dataKey="procedimentos" fill="#a78bfa" radius={[4, 4, 0, 0]} name="Procedimentos" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Distribuição de procedimentos */}
                  <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                    <h3 className="text-sm font-medium text-slate-300 mb-4">Distribuição de Serviços</h3>
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={getProcedimentosDist()}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {getProcedimentosDist().map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                          labelStyle={{ color: '#e2e8f0' }}
                          itemStyle={{ color: '#f1f5f9' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400 text-sm">
                Dados do SIA não disponíveis para este município no período atual.
              </div>
            )}
          </div>

          {/* FILTROS E TABELA */}
          <HospitaisFilters
            filtroTexto={filtroTexto}
            setFiltroTexto={setFiltroTexto}
            filtroTipo={filtroTipo}
            setFiltroTipo={setFiltroTipo}
            onClearFilters={clearFilters}
          />
          <HospitaisTable
            hospitais={dadosFiltrados}
            onViewMap={(h) => setMapHospital(h)}
          />
        </>
      )}

      {!loading && !error && !codigoIbge && (
        <div className="mt-8 text-center text-slate-400 py-12">
          Selecione um estado e uma cidade para visualizar os hospitais.
        </div>
      )}

      {/* MODAL DO MAPA */}
      {mapHospital && (
        <MapModal
          isOpen={!!mapHospital}
          onClose={() => setMapHospital(null)}
          nome={mapHospital.nome}
          endereco={mapHospital.endereco}
          cidade={mapHospital.cidade}
          uf={mapHospital.estado}
        />
      )}
    </div>
  );
};