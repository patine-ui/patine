import { useEffect, useRef, useState } from 'react';

import { releaseUrl } from '@/inputs/photofield/photofield.web.utils';

type Address = string | null | undefined;

/**
 * The object URLs the field made for chosen files. One is released once nothing in `inUse` is it; at unmount, all but the
 * ones in `handed`, which the app was given and may still show.
 */
export const useOwnUrls = (inUse: ReadonlyArray<Address>, handed: ReadonlyArray<Address>) => {
  const [own] = useState(() => new Set<string>());
  const kept = useRef(handed);
  kept.current = handed;

  useEffect(() => {
    for (const url of own)
      if (!inUse.includes(url)) {
        own.delete(url);
        releaseUrl(url);
      }
  });

  useEffect(
    () => () => {
      for (const url of own) if (!kept.current.includes(url)) releaseUrl(url);
    },
    [own]
  );

  return (url: string) => {
    own.add(url);
  };
};
