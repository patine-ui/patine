import type { AvatarStatus } from './avatar.types';

export const AVATAR_SIZE = {
  sm: 32,
  md: 40,
  lg: 56,
} as const;

/** Initials take this share of the avatar's size. */
export const INITIALS_SCALE = 0.4;

/** A group's ring around each avatar, in the background color, so overlapping ones stay apart. */
export const GROUP_RING = 2;
export const DEFAULT_OVERLAP = 0.25;

/** A picture that takes longer than this shows the initials while it loads; a quicker one never flashes them. */
export const FALLBACK_DELAY_MS = 400;

/** The status dot's share of the avatar, never too small to tell its shape, and the gap around it. */
export const STATUS_DOT = { scale: 0.26, min: 10, ring: 2 } as const;

/** What tells each status apart without its color: a full dot, a crescent, a bar across it, a ring. */
export const STATUS_MARK: Record<AvatarStatus, 'none' | 'crescent' | 'bar' | 'ring'> = {
  online: 'none',
  away: 'crescent',
  busy: 'bar',
  offline: 'ring',
};
