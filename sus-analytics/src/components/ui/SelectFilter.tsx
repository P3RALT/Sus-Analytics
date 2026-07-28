interface SelectFilterProps {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { value: string; label: string }[];
  className?: string;
}

export const SelectFilter = ({ label, value, onChange, options, className }: SelectFilterProps) => {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
      <select
        value={value}
        onChange={onChange}
        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};