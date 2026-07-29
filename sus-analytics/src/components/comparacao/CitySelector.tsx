import { useState, useEffect } from 'react';
import { getEstados, getMunicipiosPorUF } from '../../services/apiIbge';
import { Loader2 } from 'lucide-react';

interface CitySelectorProps {
  label: string;
  onSelect: (codigo: number, nome: string, populacao: number) => void;
  disabled?: boolean;
}

export const CitySelector = ({ label, onSelect, disabled }: CitySelectorProps) => {
  const [estados, setEstados] = useState<{ sigla: string; nome: string }[]>([]);
  const [municipios, setMunicipios] = useState<{ id: number; nome: string }[]>([]);
  const [ufSelecionada, setUfSelecionada] = useState('');
  const [selectedCity, setSelectedCity] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getEstados().then((data) => {
      setEstados(data.map((uf: any) => ({ sigla: uf.sigla, nome: uf.nome })));
    });
  }, []);

  useEffect(() => {
    if (ufSelecionada) {
      setLoading(true);
      getMunicipiosPorUF(ufSelecionada).then((data) => {
        setMunicipios(data.map((m: any) => ({ id: m.id, nome: m.nome })));
        setLoading(false);
      });
      setSelectedCity(null);
    }
  }, [ufSelecionada]);

  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = Number(e.target.value);
    const city = municipios.find((m) => m.id === id);
    setSelectedCity(id);
    if (city) {
      // População fictícia (em produção, buscar do IBGE)
      const populacao = 10000 + Math.floor(Math.random() * 500000);
      onSelect(id, city.nome, populacao);
    }
  };

  return (
    <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
      <span className="text-sm font-medium text-slate-300 block mb-3">{label}</span>
      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={ufSelecionada}
          onChange={(e) => setUfSelecionada(e.target.value)}
          disabled={disabled}
          className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <option value="">UF</option>
          {estados.map((uf) => (
            <option key={uf.sigla} value={uf.sigla}>
              {uf.sigla}
            </option>
          ))}
        </select>
        <select
          value={selectedCity || ''}
          onChange={handleCityChange}
          disabled={!ufSelecionada || loading || disabled}
          className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <option value="">Cidade</option>
          {municipios.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome}
            </option>
          ))}
        </select>
        {loading && <Loader2 className="w-5 h-5 animate-spin text-blue-400 self-center" />}
      </div>
    </div>
  );
};