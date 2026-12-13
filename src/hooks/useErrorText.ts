import { useTranslation } from 'react-i18next';
import type { ErrorInfo } from '../lib/errors';

/** Returns a function that renders an ErrorInfo in the current language. */
export function useErrorText() {
  const { t } = useTranslation();
  return (error: ErrorInfo) =>
    error.key === 'errors.request' ? t(error.key, { status: error.status, reason: error.reason }) : t(error.key);
}
