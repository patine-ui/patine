import { MARK_SIZE } from '@/actions/button/button.constants';
import { COMPLETION_LOOK, COMPLETION_SIZE, COMPLETION_STATUS } from './completion.constants';
import type { CompletionPlan, CompletionProps, CompletionShape, CompletionStatus } from './completion.types';

const { pending, success, error, idle } = COMPLETION_STATUS;

/** A core this small gives its mark more of itself. */
const SMALL_CORE = 24;

/** The gap between a ring and its core, for a side. */
export const gapOf = (side: number) => Math.max(COMPLETION_LOOK.min, Math.round(side * COMPLETION_LOOK.gapShare));

/** The ring's stroke and the core's side for a size. */
export const getCompletionShape = (size: NonNullable<CompletionProps['size']>): CompletionShape => {
  const side = typeof size === 'number' ? size : COMPLETION_SIZE[size];
  const ring = Math.max(COMPLETION_LOOK.min, Math.round(side * COMPLETION_LOOK.ringShare));
  return {
    side,
    ring,
    core: side - 2 * (ring + gapOf(side)),
  };
};

/** How much Button's mark grows or shrinks to fit a core. */
export const getMarkScale = (core: number) =>
  (core * (core < SMALL_CORE ? COMPLETION_LOOK.markShareSmall : COMPLETION_LOOK.markShare)) / MARK_SIZE;

/** What was there leaves in this long, before what comes next starts from nothing. */
const OUT_MS = 160;

/** From a ring that runs: its head goes round to its tail, or it brakes. */
const CLOSES: CompletionPlan = { ring: 'closed', ringMs: 420, track: 0, core: 300, mark: 440, land: 420 };
const BRAKES: CompletionPlan = { ring: 'drained', ringMs: 110, track: 110, core: 200, mark: 260, land: 0 };
/** From nothing. */
const DRAWS: CompletionPlan = { ring: 'closed', ringMs: 240, track: 0, core: 140, mark: 260, land: 240 };
const FAILS: CompletionPlan = { ring: 'off', track: 0, core: 60, mark: 120, land: 0 };
/** Inside a ring that is already closed. */
const LANDS: CompletionPlan = { ring: 'off', track: 0, core: 0, mark: 120, land: 0 };
const STILL = { track: 0, core: 0, mark: 0, land: 0 };
const RUNS: CompletionPlan = { ...STILL, ring: 'orbit' };
const LEAVES: CompletionPlan = { ...STILL, ring: 'off' };
const CLOSED: CompletionPlan = { ...STILL, ring: 'closed' };

const later = (plan: CompletionPlan, by: number): CompletionPlan => ({
  ...plan,
  ringDelay: by,
  core: plan.core + by,
  mark: plan.mark + by,
  land: plan.land + by,
});

/** Failure is shorter than success on purpose: bad news is said, not staged. */
export const getCompletionPlan = (from: CompletionStatus | undefined, to: CompletionStatus, ringless = false): CompletionPlan => {
  if (to === pending) return RUNS;
  if (to === idle) return LEAVES;
  if (from === undefined) return to === success ? CLOSED : LEAVES;
  if (ringless) return to === success ? LANDS : FAILS;
  if (to === success) return from === pending ? CLOSES : from === error ? later(DRAWS, OUT_MS) : DRAWS;
  if (from === pending) return BRAKES;
  // A closed ring comes undone first.
  return from === success ? { ring: 'drained', ringMs: 200, ringDelay: 120, track: 230, core: 320, mark: 380, land: 0 } : FAILS;
};
