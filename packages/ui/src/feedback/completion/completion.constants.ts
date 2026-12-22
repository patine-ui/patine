import { BUTTON_STATUS, MARK_SIZE } from '@/actions/button/button.constants';

/** Button's own, so one mutation's `status` drives both. */
export const COMPLETION_STATUS = BUTTON_STATUS;

/** The disc's side. */
export const COMPLETION_SIZE = { sm: 28, md: 48, lg: 72 } as const;

/** The mark's side as a share of the disc's. */
const MARK_SHARE = 0.56;

/** How much Button's mark grows to fit the disc. */
export const markScaleOf = (side: number) => (side * MARK_SHARE) / MARK_SIZE;
