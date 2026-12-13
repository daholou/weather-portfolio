import type { TrustLabel } from '../lib/agreement';
import { formatScore } from '../lib/format';
import { TRUST_COLORS } from './theme';

interface Props {
  score: number | null;
  label: TrustLabel | null;
  size?: 'sm' | 'lg';
}

/** Status dot + label + score, so the level is never conveyed by color alone. */
export function TrustBadge({ score, label, size = 'sm' }: Props) {
  const dot = size === 'lg' ? 'h-3 w-3' : 'h-2 w-2';
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden
        className={`${dot} rounded-full`}
        style={{ backgroundColor: label ? TRUST_COLORS[label] : '#c2c2c2' }}
      />
      <span className={size === 'lg' ? 'text-lg font-medium' : 'text-xs'}>
        {label ?? 'No data'} · {formatScore(score)}
      </span>
    </span>
  );
}
