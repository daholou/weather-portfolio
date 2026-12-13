import { useTranslation } from 'react-i18next';
import type { TrustLabel } from '../lib/agreement';
import { formatScore } from '../lib/format';
import { useChartTheme } from './theme';

interface Props {
  score: number | null;
  label: TrustLabel | null;
  size?: 'sm' | 'lg';
}

/** Status dot + label + score, so the level is never conveyed by color alone. */
export function TrustBadge({ score, label, size = 'sm' }: Props) {
  const { t } = useTranslation();
  const { trust, ink } = useChartTheme();
  const dot = size === 'lg' ? 'h-3 w-3' : 'h-2 w-2';
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden
        className={`${dot} rounded-full`}
        style={{ backgroundColor: label ? trust[label] : ink.axis }}
      />
      <span className={size === 'lg' ? 'text-lg font-medium' : 'text-xs'}>
        {label ? t(`trust.labels.${label}`) : t('trust.noData')} · {formatScore(score)}
      </span>
    </span>
  );
}
