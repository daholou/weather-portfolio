/** Shared class strings for segmented controls (tabs, language and theme switchers). */
export const segmentGroup = 'inline-flex rounded-lg bg-surface-muted p-1';

export function segmentButton(selected: boolean): string {
  return `rounded-md ${selected ? 'bg-surface-raised font-medium text-ink shadow-sm' : 'text-ink-muted hover:text-ink'}`;
}
