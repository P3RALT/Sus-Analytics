import type { Hospital } from '../../types/hospital';
import { MapPin, Eye } from 'lucide-react';

interface HospitaisTableProps {
  hospitais: Hospital[];
  onViewMap: (hospital: Hospital) => void;
  onViewDetails?: (hospital: Hospital) => void; // opcional, para futura expansão
}

export const HospitaisTable = ({ hospitais, onViewMap }: HospitaisTableProps) => {
  if (hospitais.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400 bg-slate-800/30 rounded-lg">
        Nenhum hospital encontrado com os filtros atuais.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-slate-800/30 rounded-lg p-1">
      <table className="w-full text-sm text-left text-slate-300">
        <thead className="text-xs uppercase bg-slate-800/70 text-slate-400">
          <tr>
            <th scope="col" className="px-4 py-3">CNES</th>
            <th scope="col" className="px-4 py-3">Nome</th>
            <th scope="col" className="px-4 py-3">Cidade</th>
            <th scope="col" className="px-4 py-3">Estado</th>
            <th scope="col" className="px-4 py-3">Tipo</th>
            <th scope="col" className="px-4 py-3">Leitos</th>
            <th scope="col" className="px-4 py-3">UTI</th>
            <th scope="col" className="px-4 py-3">Emergência</th>
            <th scope="col" className="px-4 py-3">Telefone</th>
            <th scope="col" className="px-4 py-3">Endereço</th>
            <th scope="col" className="px-4 py-3 text-center">Ações</th>
          </tr>
        </thead>
        <tbody>
          {hospitais.map((hospital, index) => (
            <tr key={hospital.cnes + index} className="border-b border-slate-700/50 hover:bg-slate-700/30">
              <td className="px-4 py-3 font-mono text-xs">{hospital.cnes}</td>
              <td className="px-4 py-3 font-medium text-white">{hospital.nome}</td>
              <td className="px-4 py-3">{hospital.cidade}</td>
              <td className="px-4 py-3">{hospital.estado}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium
                  ${hospital.tipo === 'Público' ? 'bg-green-500/20 text-green-300' : ''}
                  ${hospital.tipo === 'Filantrópico' ? 'bg-blue-500/20 text-blue-300' : ''}
                  ${hospital.tipo === 'Privado' ? 'bg-purple-500/20 text-purple-300' : ''}
                `}>
                  {hospital.tipo}
                </span>
              </td>
              <td className="px-4 py-3">{hospital.leitos || 'N/A'}</td>
              <td className="px-4 py-3">{hospital.uti || 'N/A'}</td>
              <td className="px-4 py-3">{hospital.emergencia || 'N/A'}</td>
              <td className="px-4 py-3">{hospital.telefone}</td>
              <td className="px-4 py-3">
                <div className="text-xs">
                  <div>{hospital.endereco}</div>
                  <div className="text-slate-500">{hospital.bairro}</div>
                </div>
              </td>
              <td className="px-4 py-3 text-center">
                <div className="flex items-center justify-center gap-1.5">
                  <button
                    onClick={() => onViewMap(hospital)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                    title="Ver no mapa"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Mapa</span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};