import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getEstados, getMunicipiosPorUF } from '../services/apiIbge';
import { getEstabelecimentosPorMunicipio } from '../services/ApiCnes';
import type { EstabelecimentoSaude } from '../types/sus';
import { geocodeAddress } from '../services/apiGeocode';
import { Loader2, MapPin, AlertCircle } from 'lucide-react';

// Correção do ícone padrão Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Ícones personalizados
const createIcon = (color: string, symbol: string) => {
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color:${color}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.4); font-size: 16px; color: white;">${symbol}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const icons = {
  hospital: createIcon('#e74c3c', '🏥'),
  ubs: createIcon('#2ecc71', '🏥'),
  upa: createIcon('#f39c12', '🚑'),
  vacina: createIcon('#3498db', '💉'),
  default: createIcon('#95a5a6', '📍'),
};

const getTipo = (est: EstabelecimentoSaude): keyof typeof icons => {
  const nome = (est.no_fantasia || '').toLowerCase();
  if (nome.includes('hospital') || nome.includes('maternidade')) return 'hospital';
  if (nome.includes('ubs') || nome.includes('unidade basica') || nome.includes('posto de saude') || nome.includes('centro de saude')) return 'ubs';
  if (nome.includes('upa') || nome.includes('pronto atendimento')) return 'upa';
  if (nome.includes('vacina') || nome.includes('imunizacao') || nome.includes('sala de vacina')) return 'vacina';
  return 'default';
};

export const MapaPage: React.FC = () => {
  const [selectedUf, setSelectedUf] = useState<string>('MG');
  const [selectedMunicipioId, setSelectedMunicipioId] = useState<number | null>(null);
  const [selectedMunicipioNome, setSelectedMunicipioNome] = useState<string>('');

  // Estados para geocodificação em lote
  const [geocoded, setGeocoded] = useState<{ lat: number; lon: number; address: string }[]>([]);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geocodeError, setGeocodeError] = useState<string | null>(null);
  const [geocodeProgress, setGeocodeProgress] = useState(0);
  
  // Referência para cancelar requisições
  const abortControllerRef = useRef<AbortController | null>(null);

  // Buscar estados
  const { data: estados } = useQuery({
    queryKey: ['estados'],
    queryFn: getEstados,
  });

  // Buscar municípios
  const { data: municipios } = useQuery({
    queryKey: ['municipios', selectedUf],
    queryFn: () => getMunicipiosPorUF(selectedUf),
    enabled: !!selectedUf,
  });

  // Buscar estabelecimentos
  const {
    data: estabelecimentos = [],
    isLoading: loadingEstabelecimentos,
    isError: errorEstabelecimentos,
  } = useQuery({
    queryKey: ['estabelecimentos', selectedMunicipioId],
    queryFn: () => getEstabelecimentosPorMunicipio(selectedMunicipioId!),
    enabled: !!selectedMunicipioId,
  });

  // Geocodificação em lote (apenas 20 primeiros)
  useEffect(() => {
    // Cancelar requisições anteriores
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    if (estabelecimentos.length === 0 || !selectedMunicipioNome) {
      setGeocoded([]);
      setGeocodeProgress(0);
      return;
    }

    const limit = 20;
    const itemsToGeocode = estabelecimentos.slice(0, limit);

    const geocodeBatch = async () => {
      setIsGeocoding(true);
      setGeocodeError(null);
      const results: { lat: number; lon: number; address: string }[] = [];
      
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        for (let i = 0; i < itemsToGeocode.length; i++) {
          // Verifica se foi cancelado
          if (controller.signal.aborted) break;

          const est = itemsToGeocode[i];
          const endereco = `${est.no_logradouro || ''}, ${est.nu_endereco || ''} - ${selectedMunicipioNome}, ${selectedUf}`;
          
          try {
            const data = await geocodeAddress(endereco);
            results.push(data ? { lat: data.lat, lon: data.lon, address: data.display_name } : { lat: 0, lon: 0, address: '' });
          } catch (err) {
            console.error(`Erro ao geocodificar ${est.no_fantasia}:`, err);
            results.push({ lat: 0, lon: 0, address: '' });
          }
          
          setGeocodeProgress(Math.round(((i + 1) / itemsToGeocode.length) * 100));
          
          // Delay de 1s entre requisições, exceto se cancelado
          if (!controller.signal.aborted && i < itemsToGeocode.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
        
        if (!controller.signal.aborted) {
          setGeocoded(results);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setGeocodeError('Erro ao geocodificar endereços. Alguns marcadores podem não aparecer.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsGeocoding(false);
        }
      }
    };

    geocodeBatch();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [estabelecimentos, selectedMunicipioNome, selectedUf]);

  // Combinar dados
  const markers = useMemo(() => {
    const limit = 20;
    return estabelecimentos.slice(0, limit).map((est, idx) => ({
      ...est,
      lat: geocoded[idx]?.lat || 0,
      lon: geocoded[idx]?.lon || 0,
      address: geocoded[idx]?.address || '',
    }));
  }, [estabelecimentos, geocoded]);

  // Centro do mapa: primeiro ponto válido ou coordenadas aproximadas da cidade
  const center = useMemo(() => {
    const validMarker = markers.find(m => m.lat && m.lon);
    if (validMarker) {
      return [validMarker.lat, validMarker.lon];
    }
    // Fallback: centro do Brasil
    return [-15.7934, -47.8822];
  }, [markers]);

  // Handlers
  const handleUfChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedUf(e.target.value);
    setSelectedMunicipioId(null);
    setSelectedMunicipioNome('');
    setGeocoded([]);
    setGeocodeProgress(0);
    setGeocodeError(null);
  };

  const handleMunicipioChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = Number(e.target.value);
    const mun = municipios?.find((m) => m.id === id);
    setSelectedMunicipioId(id);
    setSelectedMunicipioNome(mun?.nome || '');
    setGeocoded([]);
    setGeocodeProgress(0);
    setGeocodeError(null);
  };

  const isLoading = loadingEstabelecimentos || isGeocoding;

  return (
    <div className="p-6 bg-[#0a0f1e] min-h-screen text-slate-100">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <MapPin className="w-6 h-6 text-blue-400" />
          Mapa Interativo
        </h1>
        <span className="text-slate-400">
          {markers.filter(m => m.lat && m.lon).length} de {estabelecimentos.length} estabelecimentos
        </span>
      </div>

      {/* Filtros */}
      <div className="bg-slate-800/50 p-4 rounded-xl flex flex-wrap gap-4 mb-6">
        <select
          value={selectedUf}
          onChange={handleUfChange}
          className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white focus:ring-2 focus:ring-blue-500"
        >
          {estados?.map((uf) => (
            <option key={uf.sigla} value={uf.sigla}>
              {uf.nome} ({uf.sigla})
            </option>
          ))}
        </select>
        <select
          value={selectedMunicipioId || ''}
          onChange={handleMunicipioChange}
          disabled={!selectedUf}
          className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <option value="">Selecione a cidade</option>
          {municipios?.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome}
            </option>
          ))}
        </select>
        {isLoading && (
          <div className="flex items-center gap-2 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            {isGeocoding ? `Geocodificando... ${geocodeProgress}%` : 'Carregando...'}
          </div>
        )}
        {geocodeError && (
          <div className="flex items-center gap-2 text-amber-400">
            <AlertCircle className="w-5 h-5" />
            <span className="text-xs">{geocodeError}</span>
          </div>
        )}
      </div>

      {/* Mapa */}
      <div className="bg-slate-800/30 rounded-xl overflow-hidden" style={{ height: '70vh' }}>
        {selectedMunicipioId ? (
          <MapContainer
            key={`${selectedMunicipioId}-${markers.length}`}
            center={center as [number, number]}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {markers.map((est, idx) => {
              if (!est.lat || !est.lon) return null;
              const tipo = getTipo(est);
              const icon = icons[tipo] || icons.default;
              return (
                <Marker key={idx} position={[est.lat, est.lon]} icon={icon}>
                  <Popup>
                    <div className="text-sm">
                      <strong>{est.no_fantasia || 'Sem nome'}</strong><br />
                      <span className="text-xs text-slate-600">{est.tp_gestao || 'Gestão'}</span><br />
                      {est.no_logradouro && (
                        <span className="text-xs">{est.no_logradouro}, {est.nu_endereco}</span>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400">
            Selecione uma cidade para visualizar os estabelecimentos no mapa.
          </div>
        )}
      </div>
    </div>
  );
};