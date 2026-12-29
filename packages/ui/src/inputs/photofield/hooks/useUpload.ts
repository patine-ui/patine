import { useEffect, useRef, useState } from 'react';

import type { PhotoUploadControls } from '@/inputs/photofield/photofield.types';
import { toPercent } from '@/inputs/photofield/photofield.utils';

export interface UploadState<Item> {
  item: Item;
  /** 0 to 1, once the upload has said */
  progress?: number;
  stopped: boolean;
}

interface Params<Item, Result> {
  run: (item: Item, controls: PhotoUploadControls) => Promise<Result>;
  onStart: () => void;
  /** Each further quarter on the way, for saying aloud */
  onQuarter: (percent: number) => void;
  onDone: (item: Item, result: Result) => void;
  onStopped: () => void;
}

/** One upload: going up, stopped, again and cancel. It draws nothing and knows nothing of what goes up. */
export const useUpload = <Item, Result>(params: Params<Item, Result>) => {
  const [state, setState] = useState<UploadState<Item>>();
  const running = useRef<AbortController>(null);
  const latest = useRef(params);
  latest.current = params;

  useEffect(() => () => running.current?.abort(), []);

  const send = async (item: Item) => {
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    const { signal } = controller;
    let said = 0;
    setState({ item, stopped: false });
    latest.current.onStart();
    try {
      const result = await latest.current.run(item, {
        signal,
        onProgress: (progress) => {
          if (signal.aborted) return;
          const percent = toPercent(progress) ?? 0;
          if (percent >= said + 25 && percent < 100) {
            said = percent - (percent % 25);
            latest.current.onQuarter(percent);
          }
          setState({ item, progress, stopped: false });
        },
      });
      if (signal.aborted) return;
      setState(undefined);
      latest.current.onDone(item, result);
    } catch {
      if (signal.aborted) return;
      setState({ item, stopped: true });
      latest.current.onStopped();
    }
  };

  return {
    state,
    send,
    retry: () => {
      if (state?.stopped) send(state.item);
    },
    cancel: () => {
      running.current?.abort();
      setState(undefined);
    },
  };
};
