import { useState } from 'react';
import { CitySelector } from '../components/comparacao/CitySelector';
import { useComparacao } from '../hooks/useComparacao';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip, Legend
} from 'recharts';
import {Building2, Bed, Syringe, Calendar, HeartPulse, Loader2, AlertCircle,TrendingUp, TrendingDown, Minus, DollarSign, Microscope, ClipboardList,
  Activity } from 'lucide-react';
import type { MetricCardProps } from '../types/comparacao';

const MetricCard = ({
  label,
  value1,
  value2,
  icon: Icon,
  unit = '',
  prefix = '',
  isDecimal = false,
  invertColor = false,
}: MetricCardProps) => {
  const diff = value2 - value1;
  const diffPercent = value1 !== 0 ? ((diff / value1) * 100) : 0;
  const isNeutral = diff === 0;

  // Lógica de cores considerando métricas invertidas
  const isPositive = invertColor ? diff < 0 : diff > 0;
  const isNegative = invertColor ? diff > 0 : diff < 0;

  const formatValue = (v: number) => {
    const formatted = isDecimal ? v.toFixed(1) : v.toLocaleString('pt-BR');
    return `${prefix}${formatted}${unit ? ' ' + unit : ''}`;
  };

  const maxValue = Math.max(Math.abs(value1), Math.abs(value2)) || 1;

  return (
    <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-slate-400 uppercase font-medium">{label}</span>
        <Icon className="w-4 h-4 text-blue-400" />
      </div>

      <div className="flex justify-between items-center my-1">
        <span className="text-lg font-bold text-blue-400">{formatValue(value1)}</span>
        <span className="text-slate-500 text-xs font-semibold px-1">VS</span>
        <span className="text-lg font-bold text-emerald-400">{formatValue(value2)}</span>
      </div>

      {/* Barras Comparativas Proporcionais */}
      <div className="mt-2 flex gap-1">
        <div className="flex-1 h-2 bg-slate-700/60 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-500"
            style={{ width: `${Math.min((value1 / maxValue) * 100, 100)}%` }}
          />
        </div>
        <div className="flex-1 h-2 bg-slate-700/60 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${Math.min((value2 / maxValue) * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Variação Percentual e Absoluta */}
      <div className="flex justify-between text-xs text-slate-400 mt-2 pt-1 border-t border-slate-700/30">
        <span>Variação: {isNeutral ? '0%' : `${diffPercent > 0 ? '+' : ''}${diffPercent.toFixed(1)}%`}</span>
        <div className="flex items-center gap-1 font-medium">
          {isPositive && <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />}
          {isNegative && <TrendingDown className="w-3.5 h-3.5 text-rose-400" />}
          {isNeutral && <Minus className="w-3.5 h-3.5 text-slate-400" />}
          <span className={isPositive ? 'text-emerald-400' : isNegative ? 'text-rose-400' : 'text-slate-400'}>
            {diff > 0 ? '+' : ''}{formatValue(diff)}
          </span>
        </div>
      </div>
    </div>
  );
};

export const ComparacaoPage = () => {
  const [cidade1, setCidade1] = useState<{ codigo: number; nome: string; populacao: number } | null>(null);
  const [cidade2, setCidade2] = useState<{ codigo: number; nome: string; populacao: number } | null>(null);

  const { dadosCidade1, dadosCidade2, loading, error } = useComparacao(cidade1, cidade2);

  // Derivado diretamente dos estados de cidade para evitar dessincronização
  const ambasSelecionadas = Boolean(cidade1 && cidade2);

  const handleSelectCidade1 = (codigo: number, nome: string, populacao: number) => {
    setCidade1({ codigo, nome, populacao });
  };

  const handleSelectCidade2 = (codigo: number, nome: string, populacao: number) => {
    setCidade2({ codigo, nome, populacao });
  };

  const getRadarData = () => {
    if (!dadosCidade1 || !dadosCidade2) return [];
    const metrics = [
      { key: 'hospitais', label: 'Hospitais' },
      { key: 'leitos', label: 'Leitos' },
      { key: 'consultas', label: 'Consultas' },
      { key: 'vacinacao', label: 'Vacinação' },
      { key: 'mortalidade', label: 'Mortalidade' },
      { key: 'gastos', label: 'Gastos' },
      { key: 'exames', label: 'Exames' },
      { key: 'procedimentos', label: 'Procedimentos' },
      { key: 'internacoes', label: 'Internações' },
    ];

    return metrics.map(({ key, label }) => {
      const v1 = (dadosCidade1[key as keyof typeof dadosCidade1] as number) || 0;
      const v2 = (dadosCidade2[key as keyof typeof dadosCidade2] as number) || 0;
      const max = Math.max(v1, v2) || 1;
      return {
        metric: label,
        cidade1: Math.round((v1 / max) * 100),
        cidade2: Math.round((v2 / max) * 100),
        v1Real: v1,
        v2Real: v2,
      };
    });
  };

  return (
    <div className="p-6 bg-[#0a0f1e] min-h-screen text-slate-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <HeartPulse className="w-6 h-6 text-blue-400" />
          Comparação entre Cidades
        </h1>
        <span className="text-slate-400 text-sm">
          Selecione duas cidades para comparar indicadores de saúde
        </span>
      </div>

      {/* Selectores */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <CitySelector
          label="🏙️ Cidade 1"
          onSelect={handleSelectCidade1}
          disabled={loading}
        />
        <CitySelector
          label="🏙️ Cidade 2"
          onSelect={handleSelectCidade2}
          disabled={loading}
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      )}

      {/* Erro */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 mb-6 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Conteúdo Principal */}
      {!loading && !error && ambasSelecionadas && dadosCidade1 && dadosCidade2 && (
        <div className="space-y-8">
          
          {/* Legenda de Identificação das Cidades */}
          <div className="flex items-center justify-between bg-slate-800/40 p-3 rounded-lg border border-slate-700/40">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-500"></span>
              <span className="font-semibold text-white">{cidade1?.nome}</span>
            </div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">VS</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white">{cidade2?.nome}</span>
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
            </div>
          </div>

          {/* Grid de Cards das Métricas */}
          <div>
            <h2 className="text-lg font-semibold text-white mb-4">Comparação de Indicadores</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <MetricCard label="Hospitais" value1={dadosCidade1.hospitais} value2={dadosCidade2.hospitais} icon={Building2} />
              <MetricCard label="Leitos" value1={dadosCidade1.leitos} value2={dadosCidade2.leitos} icon={Bed} />
              <MetricCard label="Consultas" value1={dadosCidade1.consultas} value2={dadosCidade2.consultas} icon={Calendar} />
              <MetricCard label="Vacinação" value1={dadosCidade1.vacinacao} value2={dadosCidade2.vacinacao} icon={Syringe} />
              <MetricCard label="Gastos Anuais" value1={dadosCidade1.gastos} value2={dadosCidade2.gastos} icon={DollarSign} unit="R$" />
              <MetricCard label="Exames" value1={dadosCidade1.exames} value2={dadosCidade2.exames} icon={Microscope} />
              <MetricCard label="Procedimentos" value1={dadosCidade1.procedimentos} value2={dadosCidade2.procedimentos} icon={ClipboardList} />
              <MetricCard label="Internações" value1={dadosCidade1.internacoes} value2={dadosCidade2.internacoes} icon={Activity} />
              <MetricCard label="Taxa Mortalidade" value1={dadosCidade1.mortalidade} value2={dadosCidade2.mortalidade} icon={HeartPulse} isDecimal unit="%" />
            </div>
          </div>

          {/* Gráfico Radar */}
          <div className="bg-slate-800/30 p-6 rounded-xl border border-slate-700/50">
            <h3 className="text-sm font-medium text-slate-300 mb-4">Comparativo Multidimensional Normalizado (%)</h3>
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart data={getRadarData()}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="metric" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis stroke="#94a3b8" domain={[0, 100]} />
                <Radar
                  name={cidade1?.nome || 'Cidade 1'}
                  dataKey="cidade1"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.3}
                />
                <Radar
                  name={cidade2?.nome || 'Cidade 2'}
                  dataKey="cidade2"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.3}
                />
                <Legend wrapperStyle={{ color: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#e2e8f0', fontWeight: 'bold' }}
                  itemStyle={{ color: '#f1f5f9' }}
                  formatter={(value: any, name: any, item: any) => {
                    const rawVal = name === cidade1?.nome ? item?.payload?.v1Real : item?.payload?.v2Real;
                    const valFormatado = typeof rawVal === 'number' ? rawVal.toLocaleString('pt-BR') : '0';
                    return [`${valFormatado} (${value}%)`, String(name)];
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Resumo Comparativo */}
          <div className="bg-slate-800/20 p-5 rounded-xl border border-slate-700/50 text-sm text-slate-300 space-y-3">
            <h3 className="font-semibold text-white text-base">📊 Resumo Comparativo</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/30">
                <p className="font-semibold text-blue-400 mb-1">{cidade1?.nome}</p>
                <p>Possui <strong>{dadosCidade1.hospitais}</strong> hospitais e <strong>{dadosCidade1.leitos}</strong> leitos.</p>
                <p>Consultas: <strong>{dadosCidade1.consultas.toLocaleString('pt-BR')}</strong></p>
                <p>Gastos estimados: <strong>R$ {dadosCidade1.gastos.toLocaleString('pt-BR')}</strong></p>
              </div>

              <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/30">
                <p className="font-semibold text-emerald-400 mb-1">{cidade2?.nome}</p>
                <p>Possui <strong>{dadosCidade2.hospitais}</strong> hospitais e <strong>{dadosCidade2.leitos}</strong> leitos.</p>
                <p>Consultas: <strong>{dadosCidade2.consultas.toLocaleString('pt-BR')}</strong></p>
                <p>Gastos estimados: <strong>R$ {dadosCidade2.gastos.toLocaleString('pt-BR')}</strong></p>
              </div>
            </div>

            {/* Diferença Relevante */}
            <div className="p-3 bg-slate-800/50 rounded-lg flex items-center justify-between">
              <span className="text-xs text-slate-400">Diferença em infraestrutura (Hospitais):</span>
              <span className={`font-semibold ${
                dadosCidade1.hospitais === dadosCidade2.hospitais 
                  ? 'text-slate-300' 
                  : dadosCidade1.hospitais > dadosCidade2.hospitais 
                    ? 'text-blue-400' 
                    : 'text-emerald-400'
              }`}>
                {dadosCidade1.hospitais === dadosCidade2.hospitais
                  ? 'Ambas possuem a mesma quantidade'
                  : `${dadosCidade1.hospitais > dadosCidade2.hospitais ? cidade1?.nome : cidade2?.nome} possui +${Math.abs(dadosCidade1.hospitais - dadosCidade2.hospitais)} hospitais`
                }
              </span>
            </div>
          </div>

        </div>
      )}

      {/* Estado Vazio (Instrução) */}
      {!loading && !error && !ambasSelecionadas && (
        <div className="text-center py-20 text-slate-400 bg-slate-800/20 rounded-xl border border-dashed border-slate-700">
          <p className="text-base font-medium text-slate-300">Selecione duas cidades acima para comparar os indicadores de saúde.</p>
          <p className="text-xs text-slate-500 mt-1">Os dados serão buscados automaticamente via CNES/SUS.</p>
        </div>
      )}
    </div>
  );
};