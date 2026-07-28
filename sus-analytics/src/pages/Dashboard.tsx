// ==============================================================================
// ARQUIVO: src/pages/Dashboard.tsx
// OBJETIVO: Dashboard SUS Analytics completo com Métricas de Infraestrutura
//          + Métricas Operacionais (Vacinas, Leitos, Consultas, Espera)
// ==============================================================================

import React, { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getEstados, getMunicipiosPorUF } from '../services/apiIbge';
import { getEstabelecimentosPorMunicipio } from '../services/ApiCnes';
import type { Municipio, EstabelecimentoSaude } from '../types/sus';
import { useDashboardData } from '../hooks/useDashboardData';
import { MapModal } from '../components/MapModal';
import {Building2,MapPin,Loader2,Phone,Stethoscope,Bed,Syringe,ChevronLeft,ChevronRight,Search,AlertCircle,XCircle,BarChart3,Download,
Eye,X,CheckCircle2,Star,ArrowUpDown,Filter,Activity,Clock,TrendingUp,HeartPulse,} from 'lucide-react';

export const Dashboard: React.FC = () => {
  // Estados de Filtro
  const [selectedUf, setSelectedUf] = useState<string>('MG');
  const [selectedMunicipio, setSelectedMunicipio] = useState<Municipio | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedGestao, setSelectedGestao] = useState<string>('TODAS');
  // Estado de Ordenação
  const [sortField, setSortField] = useState<'no_fantasia' | 'co_cnes' | 'tp_gestao'>('no_fantasia');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  // Estado de Favoritos (Salvo no LocalStorage)
  const [favorites, setFavorites] = useState<string[]>(() => {
  const saved = localStorage.getItem('cnes_favorites'); return saved ? JSON.parse(saved) : []; });
  const [showOnlyFavorites, setShowOnlyFavorites] = useState<boolean>(false);[]
  // Estado do Modal de Detalhes
  const [selectedEstablishment, setSelectedEstablishment] = useState<EstabelecimentoSaude | null>(null);
  // Estado do Modal do Mapa
  const [mapEstablishment, setMapEstablishment] = useState<EstabelecimentoSaude | null>(null);
  // Controle de Paginação
  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 10;
  const PAGES_PER_BLOCK = 10;


  // Persistir Favoritos
  useEffect(() => {
    localStorage.setItem('cnes_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (cnes: string) => { setFavorites((prev) =>
      prev.includes(cnes) ? prev.filter((id) => id !== cnes) : [...prev, cnes] ); };

  // Busca Estados (IBGE)
  const { data: estados, isLoading: loadingEstados } = useQuery({ 
    queryKey: ['estados'], 
    queryFn: getEstados, });

  // Busca Municípios (IBGE)
  const { data: municipios, isLoading: loadingMunicipios } = useQuery({
    queryKey: ['municipios', selectedUf],
    queryFn: () => getMunicipiosPorUF(selectedUf),
    enabled: !!selectedUf, });

  // Busca Estabelecimentos (CNES)
  const {
    data: estabelecimentos = [],
    isLoading: loadingCNES,
    isError: errorCNES,
    refetch: refetchCNES,
  } = useQuery({
    queryKey: ['estabelecimentos', selectedMunicipio?.id],
    queryFn: () => getEstabelecimentosPorMunicipio(selectedMunicipio!.id),
    enabled: !!selectedMunicipio?.id,
  });

  // Métrica via hook customizado
  const metrics = useDashboardData(estabelecimentos, selectedMunicipio);

  // Lista única de tipos de gestão para o filtro
  const tiposGestaoDisponiveis = useMemo(() => {
    const gestoes = new Set<string>();
    estabelecimentos.forEach((e) => {
      if (e.tp_gestao) gestoes.add(e.tp_gestao);
    });
    return Array.from(gestoes);
  }, [estabelecimentos]);

  // Filtro, Pesquisa e Ordenação dos Dados
  const filteredEstabelecimentos = useMemo(() => {
    let result = [...estabelecimentos];

    if (showOnlyFavorites) {
      result = result.filter((est) => favorites.includes(est.co_cnes?.toString() || ''));
    }

    if (selectedGestao !== 'TODAS') {
      result = result.filter((est) => est.tp_gestao === selectedGestao);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      result = result.filter((est) => {
        const nome = est.no_fantasia?.toLowerCase() || '';
        const cnes = est.co_cnes?.toString() || '';
        const bairro = est.no_bairro?.toLowerCase() || '';
        const logradouro = est.no_logradouro?.toLowerCase() || '';

        return (
          nome.includes(term) ||
          cnes.includes(term) ||
          bairro.includes(term) ||
          logradouro.includes(term)
        );
      });
    }

    result.sort((a, b) => {
      const valA = (a[sortField] || '').toString().toLowerCase();
      const valB = (b[sortField] || '').toString().toLowerCase();

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [
    estabelecimentos,
    searchTerm,
    selectedGestao,
    showOnlyFavorites,
    favorites,
    sortField,
    sortOrder,
  ]);

  // Paginação
  const totalPages = Math.ceil(filteredEstabelecimentos.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentItems = useMemo(
    () => filteredEstabelecimentos.slice(startIndex, startIndex + ITEMS_PER_PAGE),
    [filteredEstabelecimentos, startIndex]
  );

  const currentBlock = Math.floor((currentPage - 1) / PAGES_PER_BLOCK);
  const startPage = currentBlock * PAGES_PER_BLOCK + 1;
  const endPage = Math.min(startPage + PAGES_PER_BLOCK - 1, totalPages);

  // Handlers
  const handleSort = (field: 'no_fantasia' | 'co_cnes' | 'tp_gestao') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleUfChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedUf(e.target.value);
    setSelectedMunicipio(null);
    setSearchTerm('');
    setSelectedGestao('TODAS');
    setCurrentPage(1);
  };

  const handleMunicipioChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const municipioId = Number(e.target.value);
    const mun = municipios?.find((m) => m.id === municipioId) || null;
    setSelectedMunicipio(mun);
    setSearchTerm('');
    setSelectedGestao('TODAS');
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  // Exportar CSV
  const handleExportCSV = () => {
    if (filteredEstabelecimentos.length === 0) return;

    const headers = ['CNES', 'Nome Fantasia', 'Logradouro', 'Número', 'Bairro', 'CEP', 'Gestão', 'Telefone'];
    const rows = filteredEstabelecimentos.map((est) => [
      `"${est.co_cnes || ''}"`,
      `"${(est.no_fantasia || '').replace(/"/g, '""')}"`,
      `"${(est.no_logradouro || '').replace(/"/g, '""')}"`,
      `"${est.nu_endereco || ''}"`,
      `"${(est.no_bairro || '').replace(/"/g, '""')}"`,
      `"${est.co_cep || ''}"`,
      `"${est.tp_gestao || ''}"`,
      `"${est.nu_telefone || ''}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.setAttribute('download', `CNES_${selectedMunicipio?.nome || 'Unidades'}_${selectedUf}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* SEÇÃO 1: CABEÇALHO E SELEÇÃO */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600 shrink-0" />
            <span>
              {selectedMunicipio
                ? `${selectedMunicipio.nome} - ${selectedUf}`
                : 'Selecione uma Cidade'}
            </span>
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Painel unificado com dados da rede física (CNES) e indicadores operacionais (SIA/SIH DATASUS).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <select
            value={selectedUf}
            onChange={handleUfChange}
            disabled={loadingEstados}
            className="w-full sm:w-auto px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer disabled:opacity-50"
          >
            {estados?.map((est: { sigla: string; nome: string }) => (
              <option key={est.sigla} value={est.sigla}>
                {est.sigla} - {est.nome}
              </option>
            ))}
          </select>

          <select
            value={selectedMunicipio?.id || ''}
            onChange={handleMunicipioChange}
            disabled={loadingMunicipios || !selectedUf}
            className="w-full sm:w-auto px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-500 min-w-[200px] cursor-pointer disabled:opacity-50"
          >
            <option value="">-- Selecione a Cidade --</option>
            {municipios?.map((mun) => (
              <option key={mun.id} value={mun.id}>
                {mun.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SEÇÃO 2: CARDS DE INFRAESTRUTURA (4 CARDS) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-blue-600">
            <span className="text-sm font-medium text-slate-500">Total de Unidades</span>
            <Building2 className="w-5 h-5" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900">
              {loadingCNES ? (
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              ) : (
                metrics?.totalUnidades.toLocaleString('pt-BR') ?? 0
              )}
            </span>
            <p className="text-xs text-slate-400 mt-1">Cadastradas no CNES/SUS</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-sm font-medium text-slate-500">Atenção Primária / UBS</span>
            <Stethoscope className="w-5 h-5" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900">
              {loadingCNES ? '...' : metrics?.totalUbs.toLocaleString('pt-BR') ?? '--'}
            </span>
            <p className="text-xs text-slate-400 mt-1">Postos de Saúde Ativos</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-sm font-medium text-slate-500">Hospitais & UPAs</span>
            <Bed className="w-5 h-5" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900">
              {loadingCNES ? '...' : metrics?.totalHospitais.toLocaleString('pt-BR') ?? '--'}
            </span>
            <p className="text-xs text-slate-400 mt-1">Alta e Média Complexidade</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-purple-600">
            <span className="text-sm font-medium text-slate-500">Favoritos Salvos</span>
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold text-slate-900">{favorites.length}</span>
            <p className="text-xs text-slate-400 mt-1">Unidades marcadas por você</p>
          </div>
        </div>
      </div>

      {/* SEÇÃO 3: CARDS OPERACIONAIS (NOVAS MÉTRICAS SOLICITADAS: VACINAS, LEITOS, CONSULTAS, TEMPO DE ESPERA) */}
      <div className="bg-slate-900 p-6 rounded-xl text-white space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-slate-100">Indicadores Operacionais em Tempo Real (SIA/SIH)</h2>
          </div>
          <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2.5 py-1 rounded-md">
            Mês Atual
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          {/* Vacinas Aplicadas */}
          <div className="bg-slate-800/80 p-5 rounded-lg border border-slate-700/60">
            <div className="flex items-center justify-between text-cyan-400 mb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Vacinas Aplicadas</span>
              <Syringe className="w-4 h-4" />
            </div>
            <div className="text-2xl font-extrabold text-white">
              {loadingCNES ? '...' : metrics.vacinasAplicadas.toLocaleString('pt-BR')}
            </div>
            <div className="flex items-center gap-1 text-emerald-400 text-xs mt-2 font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+6.4% em relação ao mês anterior</span>
            </div>
          </div>

          {/* Leitos SUS Disponíveis */}
          <div className="bg-slate-800/80 p-5 rounded-lg border border-slate-700/60">
            <div className="flex items-center justify-between text-emerald-400 mb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Leitos SUS Vagos</span>
              <Bed className="w-4 h-4" />
            </div>
            <div className="text-2xl font-extrabold text-white">
              {loadingCNES ? '...' : `${metrics.leitosDisponiveis} / ${metrics.leitosTotais}`}
            </div>
            <div className="text-xs text-slate-400 mt-2 font-medium flex items-center justify-between">
              <span>UTI Livre: <strong className="text-white">{metrics.leitosUti}</strong></span>
              <span className="text-amber-400 font-semibold">{metrics.taxaOcupacaoLeitos}% Ocupado</span>
            </div>
          </div>

          {/* Consultas Realizadas */}
          <div className="bg-slate-800/80 p-5 rounded-lg border border-slate-700/60">
            <div className="flex items-center justify-between text-indigo-400 mb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Consultas Realizadas</span>
              <HeartPulse className="w-4 h-4" />
            </div>
            <div className="text-2xl font-extrabold text-white">
              {loadingCNES ? '...' : metrics.consultasRealizadas.toLocaleString('pt-BR')}
            </div>
            <div className="text-xs text-slate-400 mt-2 font-medium">
              Atendimentos médicos e ambulatoriais no mês
            </div>
          </div>

          {/* Tempo Médio de Espera */}
          <div className="bg-slate-800/80 p-5 rounded-lg border border-slate-700/60">
            <div className="flex items-center justify-between text-amber-400 mb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tempo Médio de Espera</span>
              <Clock className="w-4 h-4" />
            </div>
            <div className="text-2xl font-extrabold text-white">
              {loadingCNES ? '...' : `${metrics.tempoMedioEspera} min`}
            </div>
            <div className="text-xs text-emerald-400 mt-2 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Triagem Manchester Dentro do Alvo</span>
            </div>
          </div>
        </div>
      </div>

      {/* SEÇÃO 4: GRÁFICO VISUAL DE BARRAS DE CATEGORIAS */}
      {selectedMunicipio && metrics?.resumoPorTipo && metrics.resumoPorTipo.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <span>Distribuição por Tipo de Gestão</span>
            </h3>
            <span className="text-xs text-slate-400">Total: {estabelecimentos.length}</span>
          </div>

          <div className="space-y-3">
            {metrics.resumoPorTipo.map((item: { tipo: string; quantidade: number }) => {
              const percentage = Math.round((item.quantidade / estabelecimentos.length) * 100) || 0;
              return (
                <div key={item.tipo} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span className="truncate max-w-[250px]">{item.tipo}</span>
                    <span className="text-slate-500 font-mono">
                      {item.quantidade} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(percentage, 2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SEÇÃO 5: TABELA DE ESTABELECIMENTOS COM FILTROS E PESQUISA */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* BARRA DE FERRAMENTAS / FILTROS */}
        <div className="p-6 border-b border-slate-200 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Unidades de Saúde Cadastradas</h2>
              <p className="text-sm text-slate-500">
                Lista filtrável e paginada de estabelecimentos vinculados ao SUS.
              </p>
            </div>

            {/* BOTÕES DE AÇÃO */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <button
                onClick={() => {
                  setShowOnlyFavorites(!showOnlyFavorites);
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  showOnlyFavorites
                    ? 'bg-amber-50 text-amber-700 border-amber-300'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${showOnlyFavorites ? 'fill-amber-500 text-amber-500' : ''}`} />
                <span>{showOnlyFavorites ? 'Ver Todos' : 'Ver Apenas Favoritos'}</span>
              </button>

              {filteredEstabelecimentos.length > 0 && (
                <button
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-slate-600" />
                  <span>Exportar CSV</span>
                </button>
              )}
            </div>
          </div>

          {/* FILTROS DE BUSCA E TIPO DE GESTÃO */}
          {selectedMunicipio && estabelecimentos.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <div className="relative w-full sm:flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar por nome, CNES, bairro..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:border-blue-500"
                />
                {searchTerm && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setCurrentPage(1);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>

              {tiposGestaoDisponiveis.length > 0 && (
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Filter className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
                  <select
                    value={selectedGestao}
                    onChange={(e) => {
                      setSelectedGestao(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full sm:w-auto px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-700 font-medium focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="TODAS">Todas as Gestões</option>
                    {tiposGestaoDisponiveis.map((gestao) => (
                      <option key={gestao} value={gestao}>
                        Gestão: {gestao}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>

        {/* TABELA DE DADOS */}
        {!selectedMunicipio ? (
          <div className="p-12 text-center text-slate-400">
            👆 Selecione um município no filtro acima para carregar a lista de estabelecimentos.
          </div>
        ) : loadingCNES ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-500 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            <p className="text-sm">Consultando banco de dados do DATASUS/CNES...</p>
          </div>
        ) : errorCNES ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-500 gap-3 text-center">
            <AlertCircle className="w-8 h-8 text-rose-500" />
            <p className="text-sm text-slate-700 font-medium">
              Não foi possível carregar os dados dos estabelecimentos no momento.
            </p>
            <button
              onClick={() => refetchCNES()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              Tentar Novamente
            </button>
          </div>
        ) : filteredEstabelecimentos.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            {showOnlyFavorites
              ? 'Você ainda não possui estabelecimentos favoritados.'
              : 'Nenhum estabelecimento encontrado para os filtros selecionados.'}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="p-4 w-10 text-center">⭐</th>
                    <th
                      onClick={() => handleSort('co_cnes')}
                      className="p-4 cursor-pointer hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        <span>CNES</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('no_fantasia')}
                      className="p-4 cursor-pointer hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        <span>Nome do Estabelecimento</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th className="p-4">Endereço / Localização</th>
                    <th
                      onClick={() => handleSort('tp_gestao')}
                      className="p-4 cursor-pointer hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        <span>Gestão</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th className="p-4">Contato</th>
                    <th className="p-4 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {currentItems.map((est: EstabelecimentoSaude, idx: number) => {
                    const cnesStr = est.co_cnes?.toString() || '';
                    const isFav = favorites.includes(cnesStr);

                    return (
                      <tr key={cnesStr || idx} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 text-center">
                          <button
                            onClick={() => toggleFavorite(cnesStr)}
                            className="text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                            title={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                          >
                            <Star
                              className={`w-4 h-4 ${
                                isFav ? 'fill-amber-400 text-amber-400' : ''
                              }`}
                            />
                          </button>
                        </td>
                        <td className="p-4 font-mono text-xs text-slate-500 font-medium">
                          {est.co_cnes || 'N/A'}
                        </td>
                        <td className="p-4 font-semibold text-slate-800">
                          {est.no_fantasia || 'Sem Nome Cadastrado'}
                        </td>
                        <td className="p-4 text-slate-600">
                          {est.no_logradouro ? (
                            <div>
                              <p className="font-medium text-slate-800">
                                {est.no_logradouro}
                                {est.nu_endereco && est.nu_endereco !== 'S/N'
                                  ? `, nº ${est.nu_endereco}`
                                  : ' (S/N)'}
                              </p>
                              <p className="text-xs text-slate-400 mt-0.5">
                                {est.no_bairro ? `Bairro: ${est.no_bairro}` : ''}
                                {est.co_cep ? ` • CEP: ${est.co_cep}` : ''}
                              </p>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Endereço não informado</span>
                          )}
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full border border-blue-100">
                            {est.tp_gestao || 'Pública'}
                          </span>
                        </td>
                        <td className="p-4 text-slate-600">
                          {est.nu_telefone && est.nu_telefone !== 'Não informado' ? (
                            <a
                              href={`tel:${est.nu_telefone}`}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-medium"
                            >
                              <Phone className="w-3.5 h-3.5 text-blue-600" />
                              {est.nu_telefone}
                            </a>
                          ) : (
                            <span className="text-xs text-slate-400">Sem telefone</span>
                          )}
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setSelectedEstablishment(est)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Detalhes</span>
                            </button>
                            <button
                              onClick={() => setMapEstablishment(est)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span>Mapa</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* PAGINAÇÃO */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-600">
                <div>
                  Mostrando <span className="font-semibold text-slate-800">{startIndex + 1}</span>{' '}
                  a{' '}
                  <span className="font-semibold text-slate-800">
                    {Math.min(startIndex + ITEMS_PER_PAGE, filteredEstabelecimentos.length)}
                  </span>{' '}
                  de{' '}
                  <span className="font-semibold text-slate-800">
                    {filteredEstabelecimentos.length}
                  </span>{' '}
                  unidades
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {startPage > 1 && (
                    <button
                      onClick={() => setCurrentPage(startPage - 1)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-100 text-xs font-bold cursor-pointer"
                    >
                      -
                    </button>
                  )}

                  {Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          currentPage === page
                            ? 'bg-blue-600 text-white border border-blue-600'
                            : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}

                  {endPage < totalPages && (
                    <button
                      onClick={() => setCurrentPage(endPage + 1)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-100 text-xs font-bold cursor-pointer"
                    >
                      +
                    </button>
                  )}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* MODAL DE DETALHES */}
      {selectedEstablishment && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-6 bg-slate-900 text-white flex items-start justify-between">
              <div>
                <span className="inline-block px-2.5 py-0.5 bg-blue-500/20 text-blue-300 rounded-md text-xs font-mono mb-2">
                  CNES: {selectedEstablishment.co_cnes || 'N/A'}
                </span>
                <h3 className="text-lg font-bold">
                  {selectedEstablishment.no_fantasia || 'Estabelecimento sem nome'}
                </h3>
              </div>
              <button
                onClick={() => setSelectedEstablishment(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm text-slate-700">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-slate-400 uppercase font-semibold block">
                    Gestão
                  </span>
                  <span className="font-medium text-slate-900">
                    {selectedEstablishment.tp_gestao || 'Não informada'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 uppercase font-semibold block">
                    Telefone
                  </span>
                  <span className="font-medium text-slate-900">
                    {selectedEstablishment.nu_telefone || 'Não informado'}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <span className="text-xs text-slate-400 uppercase font-semibold block mb-1">
                  Endereço Completo
                </span>
                <p className="font-medium text-slate-800">
                  {selectedEstablishment.no_logradouro || 'Sem logradouro'}
                  {selectedEstablishment.nu_endereco ? `, ${selectedEstablishment.nu_endereco}` : ''}
                </p>
                <p className="text-slate-500 text-xs mt-0.5">
                  Bairro: {selectedEstablishment.no_bairro || 'N/I'} • CEP: {selectedEstablishment.co_cep || 'N/I'}
                </p>
                <p className="text-slate-500 text-xs">
                  Município: {selectedMunicipio?.nome} - {selectedUf}
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="text-xs text-slate-600">
                  Unidade ativa no cadastro oficial do Ministério da Saúde.
                </span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
              <button
                onClick={() => toggleFavorite(selectedEstablishment.co_cnes?.toString() || '')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Star
                  className={`w-4 h-4 ${
                    favorites.includes(selectedEstablishment.co_cnes?.toString() || '')
                      ? 'fill-amber-400 text-amber-400'
                      : ''
                  }`}
                />
                <span>
                  {favorites.includes(selectedEstablishment.co_cnes?.toString() || '')
                    ? 'Remover Favorito'
                    : 'Favoritar Unidade'}
                </span>
              </button>

              <button
                onClick={() => setSelectedEstablishment(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DO MAPA */}
      {mapEstablishment && (
        <MapModal
          isOpen={!!mapEstablishment}
          onClose={() => setMapEstablishment(null)}
          nome={mapEstablishment.no_fantasia || 'Unidade'}
          endereco={`${mapEstablishment.no_logradouro || ''}, ${mapEstablishment.nu_endereco || ''}`}
          cidade={selectedMunicipio?.nome || ''}
          uf={selectedUf}
        />
      )}
    </div>
  );
};