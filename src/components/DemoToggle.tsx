import { useTranslation } from 'react-i18next';

interface Props {
  enabled: boolean;
  onChange: (on: boolean) => void;
}

export function DemoToggle({ enabled, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className="flex items-center gap-2 rounded-full px-1 py-1 text-sm text-ink-muted focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span className={`relative h-5 w-9 rounded-full transition-colors ${enabled ? 'bg-accent' : 'bg-line-strong'}`}>
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-on-accent shadow transition-transform ${enabled ? 'translate-x-4' : ''}`}
        />
      </span>
      {t('controls.demoMode')}
    </button>
  );
}
