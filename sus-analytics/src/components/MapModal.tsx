import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, Loader2, MapPin } from 'lucide-react';
import { useGeocode } from '../hooks/useGeocode';

// Correção do ícone padrão do Leaflet (para evitar ícone quebrado)
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface MapModalProps {
  isOpen: boolean;
  onClose: () => void;
  nome: string;
  endereco: string;
  cidade: string;
  uf: string;
}

export const MapModal = ({ isOpen, onClose, nome, endereco, cidade, uf }: MapModalProps) => {
  const addressFull = `${endereco}, ${cidade} - ${uf}, Brasil`;
  const { lat, lon, loading, error } = useGeocode(isOpen ? addressFull : '');

  // Fechar com ESC
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden border border-slate-200">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between p-4 bg-slate-900 text-white">
          <div className="flex-1">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-400" />
              {nome || 'Localização'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 truncate max-w-sm">{endereco}, {cidade} - {uf}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-slate-400 hover:text-white" />
          </button>
        </div>

        {/* Conteúdo do mapa */}
        <div className="relative w-full h-80 bg-slate-100">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-50/80 z-10">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <span className="ml-2 text-sm text-slate-600">Buscando localização...</span>
            </div>
          )}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-50/80 z-10">
              <p className="text-sm text-red-600">Não foi possível localizar este endereço.</p>
            </div>
          )}
          {!loading && !error && lat && lon ? (
            <MapContainer
              center={[lat, lon]}
              zoom={16}
              style={{ height: '100%', width: '100%' }}
              zoomControl={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[lat, lon]}>
                <Popup>
                  <strong>{nome}</strong><br />
                  {endereco}, {cidade} - {uf}
                </Popup>
              </Marker>
            </MapContainer>
          ) : (
            !loading && !error && (
              <div className="absolute inset-0 flex items-center justify-center text-slate-500">
                <p>Endereço não disponível para exibição</p>
              </div>
            )
          )}
        </div>

        {/* Rodapé */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};