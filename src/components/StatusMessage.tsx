import type { ReactNode } from 'react';

interface Props {
  kind: 'info' | 'loading' | 'error';
  children: ReactNode;
}

const STYLES = {
  info: 'border-slate-200 bg-white text-slate-600',
  loading: 'border-slate-200 bg-white text-slate-500 animate-pulse',
  error: 'border-red-200 bg-red-50 text-red-800',
};

export function StatusMessage({ kind, children }: Props) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`rounded-lg border p-4 text-sm ${STYLES[kind]}`}>
      {children}
    </div>
  );
}
