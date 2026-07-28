import { useState, useEffect } from 'react';
import { getEstados, getMunicipiosPorUF } from '../services/apiIbge';

interface LocationSelectorProps {
  onSelectCity: (codigoIbge: number, cidadeNome: string, estadoUF: string) => void;
}

export const LocationSelector = ({ onSelectCity }: LocationSelectorProps) => {
  const [estados, setEstados] = useState<{ sigla: string; nome: string }[]>([]);
  const [municipios, setMunicipios] = useState<{ nome: string; id: number }[]>([]);
  const [ufSelecionada, setUfSelecionada] = useState('');
  const [cidadeSelecionada, setCidadeSelecionada] = useState<number | null>(null);
  const [nomeCidade, setNomeCidade] = useState('');

  useEffect(() => {
    getEstados().then((data) => {
      setEstados(data.map((uf: any) => ({ sigla: uf.sigla, nome: uf.nome })));
    });
  }, []);

  useEffect(() => {
    if (ufSelecionada) {
      getMunicipiosPorUF(ufSelecionada).then((data) => {
        setMunicipios(data.map((m: any) => ({ nome: m.nome, id: m.id })));
      });
      setCidadeSelecionada(null);
      setNomeCidade('');
    } else {
      setMunicipios([]);
    }
  }, [ufSelecionada]);

  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const codigo = Number(e.target.value);
    const cidade = municipios.find((m) => m.id === codigo);
    setCidadeSelecionada(codigo);
    setNomeCidade(cidade ? cidade.nome : '');
    if (codigo && cidade) {
      onSelectCity(codigo, cidade.nome, ufSelecionada);
    }
  };

  return (
    <div className="flex flex-wrap gap-4 items-end">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Estado</label>
        <select
          value={ufSelecionada}
          onChange={(e) => setUfSelecionada(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="">Selecione</option>
          {estados.map((uf) => (
            <option key={uf.sigla} value={uf.sigla}>
              {uf.nome} ({uf.sigla})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Cidade</label>
        <select
          value={cidadeSelecionada || ''}
          onChange={handleCityChange}
          disabled={!ufSelecionada}
          className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:opacity-50"
        >
          <option value="">Selecione</option>
          {municipios.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};