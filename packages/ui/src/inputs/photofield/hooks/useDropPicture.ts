import { useEffect, useRef, useState } from 'react';

import { IS_WEB } from '@/core/core.constants';
import type { HostRef } from '@/core/core.types';
import type { PhotoSource } from '@/inputs/photofield/photofield.types';
import type { WebEvent, WebNode } from '@/inputs/photofield/photofield.web.types';
import { isPicture, toSource } from '@/inputs/photofield/photofield.web.utils';

/** A picture dragged onto the field from the desktop. Web only. */
export const useDropPicture = (enabled: boolean, onDrop: (source: PhotoSource) => void) => {
  const root = useRef<HostRef>(null);
  const [over, setOver] = useState(false);
  const latest = useRef(onDrop);
  latest.current = onDrop;

  useEffect(() => {
    const node = root.current as unknown as WebNode | null;
    if (!IS_WEB || !enabled || !node?.addEventListener) return;
    const hold = (event: WebEvent) => {
      if (!event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      setOver(true);
    };
    const leave = (event: WebEvent) => {
      if (!node.contains(event.relatedTarget)) setOver(false);
    };
    const drop = (event: WebEvent) => {
      event.preventDefault();
      setOver(false);
      const file = event.dataTransfer?.files[0];
      if (isPicture(file)) latest.current(toSource(file));
    };
    node.addEventListener('dragover', hold);
    node.addEventListener('dragleave', leave);
    node.addEventListener('drop', drop);
    return () => {
      node.removeEventListener('dragover', hold);
      node.removeEventListener('dragleave', leave);
      node.removeEventListener('drop', drop);
    };
  }, [enabled]);

  return {
    root,
    over,
  };
};
