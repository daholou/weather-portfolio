import { useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useCitySearch } from '../hooks/useCitySearch';
import { useErrorText } from '../hooks/useErrorText';
import { useLanguage } from '../hooks/useLanguage';
import { cityLabel } from '../lib/format';
import type { City, WeatherSource } from '../types/weather';

interface Props {
  source: WeatherSource;
  onSelect: (city: City) => void;
}

export function CitySearch({ source, onSelect }: Props) {
  const { t } = useTranslation();
  const [language] = useLanguage();
  const errorText = useErrorText();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const { results, loading, error } = useCitySearch(source, query, language);
  const open = query.trim().length >= 2;

  const choose = (city: City) => {
    onSelect(city);
    setQuery('');
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') setActive((i) => Math.min(i + 1, results.length - 1));
    else if (e.key === 'ArrowUp') setActive((i) => Math.max(i - 1, 0));
    else if (e.key === 'Enter' && results[active]) choose(results[active]);
    else if (e.key === 'Escape') setQuery('');
    else return;
    e.preventDefault();
  };

  return (
    <div className="relative">
      <input
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-controls="city-results"
        aria-label={t('search.label')}
        placeholder={t('search.placeholder')}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        className="w-full rounded-lg border border-line-strong bg-surface px-4 py-2.5 shadow-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
      />
      {open && (
        <ul
          id="city-results"
          role="listbox"
          className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-line bg-surface shadow-lg"
        >
          {loading && <li className="px-4 py-2 text-sm text-ink-subtle">{t('search.searching')}</li>}
          {error && <li className="px-4 py-2 text-sm text-danger-ink">{errorText(error)}</li>}
          {!loading && !error && results.length === 0 && (
            <li className="px-4 py-2 text-sm text-ink-subtle">{t('search.noResults')}</li>
          )}
          {!loading &&
            results.map((c, i) => (
              <li
                key={c.id}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(c);
                }}
                onMouseEnter={() => setActive(i)}
                className={`cursor-pointer px-4 py-2 text-sm ${i === active ? 'bg-accent-soft' : ''}`}
              >
                {cityLabel(c, language)}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
