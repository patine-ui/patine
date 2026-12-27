import { useState } from 'react';

import type { DrawnTag } from '@/inputs/tags/tags.types';
import { mergeTags } from '@/inputs/tags/tags.utils';

/** The tags as drawn, which keeps a removed one until it has folded away. The ones it starts with don't pop in. */
export const useDrawnTags = (tags: string[]) => {
  const [state, setState] = useState(() => ({
    tags,
    drawn: tags.map(
      (tag): DrawnTag => ({
        tag,
        fresh: false,
        leaving: false,
      })
    ),
  }));
  const same = state.tags.length === tags.length && state.tags.every((tag, i) => tag === tags[i]);
  const drawn = same ? state.drawn : mergeTags(state.drawn, tags);
  if (!same) setState({ tags, drawn });
  return {
    drawn,
    drop: (gone: string) =>
      setState((now) => ({
        ...now,
        drawn: now.drawn.filter(({ tag, leaving }) => !(leaving && tag === gone)),
      })),
  };
};
