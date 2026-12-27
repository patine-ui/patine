import { createContext, type ReactNode, useContext, useRef, useState } from 'react';

import { mergeTheme } from '@/core/theme/theme.utils';
import { appFeedback, createFeedback } from './feedback';
import type { ScopedFeedback } from './feedback.types';

const FeedbackContext = createContext(appFeedback);

export interface FeedbackScopeProps extends ScopedFeedback {
  children: ReactNode;
}

/**
 * Sounds and haptics for what is inside it, one component or a part of the app: `<FeedbackScope haptics={false}>`. What you name takes the
 * place of the app's own, and of a scope round this one; the rest stays. What the app has off stays off.
 */
export const FeedbackScope = ({ children, ...own }: FeedbackScopeProps) => {
  const around = useContext(FeedbackContext);
  // Read as something is given, so the functions stay the same and a slider for the strength draws nothing again.
  const latest = useRef<() => ScopedFeedback>(() => own);
  latest.current = () => mergeTheme(around.scope(), own);
  const [value] = useState(() => createFeedback(() => latest.current()));
  return <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>;
};

/**
 * `giveFeedback`, `giveTick`, `giveStep`, `playSound` and `playHaptic` as the nearest `FeedbackScope` has them. Use these in a component of
 * your own, and a scope round it is heard and felt there too. They stay the same functions, so they are safe in a gesture.
 */
export const useFeedback = () => useContext(FeedbackContext);
