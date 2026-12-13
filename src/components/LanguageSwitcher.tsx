import { useTranslation } from 'react-i18next';
import { useLanguage } from '../hooks/useLanguage';
import { LANGUAGES } from '../lib/language';

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const [language, setLanguage] = useLanguage();
  return (
    <div role="radiogroup" aria-label={t('controls.language')} className="inline-flex rounded-lg bg-slate-100 p-1">
      {LANGUAGES.map((lng) => (
        <button
          key={lng}
          type="button"
          role="radio"
          aria-checked={lng === language}
          lang={lng}
          onClick={() => setLanguage(lng)}
          className={`rounded-md px-2.5 py-1 text-xs font-medium uppercase ${lng === language ? 'bg-white shadow-sm' : 'text-slate-600'}`}
        >
          {lng}
        </button>
      ))}
    </div>
  );
}
