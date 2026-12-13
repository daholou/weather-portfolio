import type { ReactNode } from 'react';

interface Props {
  kind: 'info' | 'loading' | 'error';
  children: ReactNode;
}

const STYLES = {
  info: 'border-line bg-surface text-ink-muted',
  loading: 'border-line bg-surface text-ink-subtle animate-pulse',
  error: 'border-danger-line bg-danger-bg text-danger-ink',
};

export function StatusMessage({ kind, children }: Props) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`rounded-lg border p-4 text-sm ${STYLES[kind]}`}>
      {children}
    </div>
  );
}
