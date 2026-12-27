import { useId } from 'react';

import { IS_WEB } from '@/core/core.constants';
import { VisuallyHidden } from './VisuallyHidden';

/**
 * `accessibilityHint` for the web, where React Native Web drops it: the hint as unseen text, and the `aria-describedby` that
 * points the control at it, after the control's own. Put `node` inside the control. Null on iOS and Android, which read the prop.
 */
export const useSpokenHint = (hint: string | undefined, own?: string) => {
  const id = useId();
  if (!IS_WEB || !hint) return null;
  return {
    describedBy: { 'aria-describedby': own ? `${own} ${id}` : id },
    // Hidden, so it stays out of a name read from the control's content; what points at it still reads it.
    node: (
      <VisuallyHidden id={id} aria-hidden>
        {hint}
      </VisuallyHidden>
    ),
  };
};
