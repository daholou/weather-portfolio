import { VARIABLES, VARIABLE_META, type Variable } from '../types/weather';

interface Props {
  value: Variable;
  onChange: (v: Variable) => void;
}

export function VariableTabs({ value, onChange }: Props) {
  return (
    <div role="tablist" aria-label="Variable" className="inline-flex rounded-lg bg-slate-100 p-1">
      {VARIABLES.map((v) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={v === value}
          onClick={() => onChange(v)}
          className={`rounded-md px-3 py-1.5 text-sm ${v === value ? 'bg-white font-medium shadow-sm' : 'text-slate-600'}`}
        >
          {VARIABLE_META[v].label}
        </button>
      ))}
    </div>
  );
}
