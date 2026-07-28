import { SearchInput } from '../ui/SearchInput';
import { SelectFilter } from '../ui/SelectFilter';

interface HospitaisFiltersProps {
  filtroTexto: string;
  setFiltroTexto: (value: string) => void;
  filtroTipo: string;
  setFiltroTipo: (value: string) => void;
  onClearFilters: () => void;
}

export const HospitaisFilters = ({
  filtroTexto,
  setFiltroTexto,
  filtroTipo,
  setFiltroTipo,
  onClearFilters,
}: HospitaisFiltersProps) => {
  const tipos = ['Todos', 'Público', 'Filantrópico', 'Privado'];

  return (
    <div className="flex flex-wrap items-center gap-4 mb-6 bg-slate-800/50 p-4 rounded-xl">
      <SearchInput
        placeholder="Buscar por nome ou cidade..."
        value={filtroTexto}
        onChange={(e) => setFiltroTexto(e.target.value)}
        className="flex-1 min-w-[200px]"
      />

      <SelectFilter
        label="Tipo"
        value={filtroTipo}
        onChange={(e) => setFiltroTipo(e.target.value)}
        options={tipos.map((t) => ({ value: t === 'Todos' ? '' : t, label: t }))}
        className="w-40"
      />

      <button
        onClick={onClearFilters}
        className="text-sm text-slate-400 hover:text-white transition-colors"
      >
        Limpar filtros
      </button>
    </div>
  );
};