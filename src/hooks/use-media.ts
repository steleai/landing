import { useCallback, useSyncExternalStore } from 'react';

/**
 * Tracks a media query. The built pages (scripts/prerender.mjs) are rendered without a screen, so a match is
 * false there and during hydration; React then moves straight to the real value, before the visitor interacts.
 */
export const useMedia = (query: string): boolean => {
  const subscribe = useCallback(
    (notify: () => void) => {
      const mq = matchMedia(query);
      mq.addEventListener('change', notify);
      return () => mq.removeEventListener('change', notify);
    },
    [query]
  );
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(query).matches,
    () => false
  );
};

export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');
