import { useCallback, useLayoutEffect } from 'react';

import { useControllableState } from '@/core/hooks/useControllableState';
import { useHydrated } from '@/core/hooks/useHydrated';
import type { AppShellStorage } from '@/navigation/appshell/appshell.types';
import { toStorage } from '@/navigation/appshell/appshell.utils';

export interface CollapsedOptions {
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  persist?: string | AppShellStorage;
}

/**
 * Whether the sidebar is collapsed, controlled or not, and remembered: read as it's first drawn, so it never shows open and then
 * shuts, and written when the user changes it. Over a server's HTML it's read right after, since the server couldn't know. A
 * controlled one is the app's to restore, so it's only written.
 */
export const useCollapsed = ({
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  persist,
}: CollapsedOptions): [boolean, (collapsed: boolean) => void] => {
  const drawn = useHydrated();
  const [value, setValue, setInner] = useControllableState(
    collapsed,
    () => (drawn ? toStorage(persist)?.get() : undefined) ?? defaultCollapsed,
    onCollapsedChange
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: read once; a storage written inline is new on every render
  useLayoutEffect(() => {
    if (drawn) return;
    const saved = toStorage(persist)?.get();
    if (saved !== undefined) setInner(saved);
  }, []);

  const change = useCallback(
    (next: boolean) => {
      setValue(next);
      toStorage(persist)?.set(next);
    },
    [persist, setValue]
  );

  return [value, change];
};
