import { useEffect, useRef, useState } from 'react';

import type { SelectOption } from '@/inputs/select/select.types';

interface RemoteSearchOptions<T> {
  query: string;
  options: ReadonlyArray<SelectOption<T>>;
  loadOptions?: (query: string) => Promise<ReadonlyArray<SelectOption<T>>>;
  onSearchChange?: (query: string) => void;
  /** ms after the last keystroke before searching */
  debounce: number;
}

/**
 * Searches as the user types, once typing pauses: calls `onSearchChange`, and `loadOptions` for a non-empty query.
 * `pending` is true from the keystroke until the results arrive (or, without `loadOptions`, until `onSearchChange` is called).
 * `failed` is true when `loadOptions` rejected for this query; `retry` asks again, at once.
 * Answers to an older query are dropped; an empty query shows `options` again.
 */
export const useRemoteSearch = <T>({ query, options, loadOptions, onSearchChange, debounce }: RemoteSearchOptions<T>) => {
  const [results, setResults] = useState<ReadonlyArray<SelectOption<T>>>([]);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // The last query sent has no answer to show: it's being retried, or typing went on and dropped its request.
  const unanswered = useRef(false);
  const callbacks = useRef({ loadOptions, onSearchChange });
  callbacks.current = { loadOptions, onSearchChange };
  const sent = useRef('');
  const remote = !!(loadOptions || onSearchChange);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` runs the same query again.
  useEffect(() => {
    if (!remote) return;
    if (query === sent.current && !unanswered.current) {
      setPending(false);
      return;
    }
    let current = true;
    let loading = false;
    setPending(!!query);
    const timer = setTimeout(
      () => {
        const { loadOptions: load, onSearchChange: notify } = callbacks.current;
        if (query !== sent.current) notify?.(query);
        sent.current = query;
        unanswered.current = false;
        setFailed(false);
        if (!load || !query) {
          setPending(false);
          return;
        }
        loading = true;
        load(query).then(
          (loaded) => {
            loading = false;
            if (!current) return;
            setResults(loaded);
            setPending(false);
          },
          () => {
            loading = false;
            if (!current) return;
            setResults([]);
            setFailed(true);
            setPending(false);
          }
        );
      },
      query !== sent.current && query ? debounce : 0
    );
    return () => {
      current = false;
      if (loading) unanswered.current = true;
      clearTimeout(timer);
    };
  }, [query, debounce, remote, attempt]);

  // The list unmounts with its sheet or dropdown, emptying the search; tell a remote list so it drops the old results.
  useEffect(
    () => () => {
      if (sent.current) callbacks.current.onSearchChange?.('');
    },
    []
  );

  const retry = () => {
    unanswered.current = true;
    setAttempt((n) => n + 1);
  };

  return {
    options: loadOptions && query ? results : options,
    pending,
    failed: failed && !!query,
    retry,
  };
};
