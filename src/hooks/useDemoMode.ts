import { useCallback, useState } from 'react';

const STORAGE_KEY = 'trust-meter:demo';

function readInitial(): boolean {
  if (typeof window === 'undefined') return false;
  if (new URLSearchParams(window.location.search).get('demo') === '1') return true;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function useDemoMode(): [boolean, (on: boolean) => void] {
  const [demo, setDemoState] = useState(readInitial);
  const setDemo = useCallback((on: boolean) => {
    setDemoState(on);
    try {
      window.localStorage.setItem(STORAGE_KEY, on ? '1' : '0');
    } catch {
      /* storage unavailable: keep in-memory state only */
    }
  }, []);
  return [demo, setDemo];
}
