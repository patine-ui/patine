import { BUTTON_STATUS } from '@/actions/button/button.constants';
import type { CompletionLook } from './completion.types';

/** Button's own, so one mutation's `status` drives both. */
export const COMPLETION_STATUS = BUTTON_STATUS;

/** The mark's side. */
export const COMPLETION_SIZE = { sm: 28, md: 48, lg: 72 } as const;

/** A closed ring of ink, a gap, and a core that carries the mark. `ring` and `gap` are shares of the side, `mark` of the core. */
export const COMPLETION_LOOK: CompletionLook = {
  ring: 'text',
  trackOpacity: 0.16,
  core: { success: 'primary', error: 'danger' },
  mark: { success: 'onPrimary', error: 'onDanger' },
  ringShare: 1 / 18,
  gapShare: 1 / 12,
  min: 2,
  markShare: 0.56,
  /** In a core under 24 points. */
  markShareSmall: 0.7,
};

/** The orbit left unlit by a failure comes up over this long, in ms. */
export const TRACK_MS = 220;
