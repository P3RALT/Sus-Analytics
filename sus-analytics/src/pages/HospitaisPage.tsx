import { useState } from 'react';
import { LocationSelector } from '../components/LocationSelector';
import { HospitaisFilters } from '../components/hospitais/HospitaisFilters';
import { HospitaisTable } from '../components/hospitais/HospitaisTable';
import { useHospitais } from '../hooks/useHospitais';
import { MapModal } from '../components/MapModal';
import type { Hospital } from '../types/hospital';

export const HospitaisPage = () => {
  const [codigoIbge, setCodigoIbge] = useState<number | null>(null);
  const [cidadeNome, setCidadeNome] = useState('');
  const [estadoUF, setEstadoUF] = useState('');
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [mapHospital, setMapHospital] = useState<Hospital | null>(null);

  const { hospitais, loading, error } = useHospitais({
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

      {/* Modal do mapa fora do bloco condicional para evitar remontagem */}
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