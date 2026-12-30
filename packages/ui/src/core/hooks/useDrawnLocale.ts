import type { Locale } from '@/core/core.types';
import { useHydrated } from './useHydrated';

/**
 * The locale to draw dates in: the one given, else none, which is the device's. A server doesn't know the device, so its HTML and the
 * page's first draw over it are in English, week included, and the device's language comes right after.
 */
export const useDrawnLocale = (locale?: Locale) => {
  const hydrated = useHydrated();
  return locale ?? (hydrated ? undefined : 'en-US');
};
