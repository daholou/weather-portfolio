import { useTranslation } from 'react-i18next';
import { useLanguage } from '../hooks/useLanguage';
import { LANGUAGES } from '../lib/language';
import { segmentButton, segmentGroup } from './ui';

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const [language, setLanguage] = useLanguage();
  return (
    <div role="radiogroup" aria-label={t('controls.language')} className={segmentGroup}>
      {LANGUAGES.map((lng) => (
        <button
          key={lng}
          type="button"
          role="radio"
          aria-checked={lng === language}
          lang={lng}
          onClick={() => setLanguage(lng)}
          className={`${segmentButton(lng === language)} px-2.5 py-1 text-xs font-medium uppercase`}
        >
          {lng}
        </button>
      ))}
    </div>
  );
}
