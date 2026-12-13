import { useTranslation } from 'react-i18next';
import { VARIABLES, type Variable } from '../types/weather';

interface Props {
  value: Variable;
  onChange: (v: Variable) => void;
}

export function VariableTabs({ value, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <div role="tablist" aria-label={t('variables.label')} className="inline-flex rounded-lg bg-slate-100 p-1">
      {VARIABLES.map((v) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={v === value}
          onClick={() => onChange(v)}
          className={`rounded-md px-3 py-1.5 text-sm ${v === value ? 'bg-white font-medium shadow-sm' : 'text-slate-600'}`}
        >
          {t(`variables.${v}`)}
        </button>
      ))}
    </div>
  );
}
