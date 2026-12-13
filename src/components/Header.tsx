import { useTranslation } from 'react-i18next';
import { DemoToggle } from './DemoToggle';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeSwitcher } from './ThemeSwitcher';

interface Props {
  demo: boolean;
  onDemoChange: (on: boolean) => void;
}

export function Header({ demo, onDemoChange }: Props) {
  const { t } = useTranslation();
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t('app.title')}</h1>
        <p className="text-sm text-ink-muted">{t('app.subtitle')}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <DemoToggle enabled={demo} onChange={onDemoChange} />
        <LanguageSwitcher />
        <ThemeSwitcher />
      </div>
    </header>
  );
}
