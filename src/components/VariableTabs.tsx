import { useTranslation } from 'react-i18next';
import { VARIABLES, type Variable } from '../types/weather';
import { segmentButton, segmentGroup } from './ui';

interface Props {
  value: Variable;
  onChange: (v: Variable) => void;
}

export function VariableTabs({ value, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <div role="tablist" aria-label={t('variables.label')} className={segmentGroup}>
      {VARIABLES.map((v) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={v === value}
          onClick={() => onChange(v)}
          className={`${segmentButton(v === value)} px-3 py-1.5 text-sm`}
        >
          {t(`variables.${v}`)}
        </button>
      ))}
    </div>
  );
}
