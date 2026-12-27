import type { ImageSourcePropType, TextStyle, ViewStyle } from 'react-native';

import type { AvatarLabels } from '@/core/theme/labels.types';
import { AVATAR_LOOK, AVATAR_SIZE, STATUS_DOT } from './avatar.constants';
import type { AvatarSize } from './avatar.types';

/** Up to two initials: first and last word ("Ada Lovelace" → "AL"), or the first letter of a single word. */
export const getInitials = (name: string | undefined) => {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  const first = words[0];
  if (!first) return '';
  const last = words.length > 1 ? words[words.length - 1] : undefined;
  // Array.from keeps a letter made of two UTF-16 units (an emoji, many scripts) whole.
  return (Array.from(first)[0] ?? '') + (last ? (Array.from(last)[0] ?? '') : '');
};

export const toAvatarSize = (size: AvatarSize) => (typeof size === 'number' ? size : AVATAR_SIZE[size]);

export const toImageSource = (src: string | ImageSourcePropType | undefined): ImageSourcePropType | undefined =>
  typeof src === 'string' ? { uri: src } : src;

/** The avatars a group shows within `max`, and how many it folds into "+N". The "+N" takes the last slot. */
export const splitAvatars = <T>(avatars: readonly T[], max?: number) => {
  if (max === undefined || avatars.length <= max)
    return {
      shown: [...avatars],
      rest: 0,
    };
  const keep = Math.max(1, max - 1);
  return {
    shown: avatars.slice(0, keep),
    rest: avatars.length - keep,
  };
};

/** What a screen reader says for a group: "Maya, Daniel and 3 others", in the provider's words. */
export const describeGroup = (names: readonly (string | undefined)[], rest: number, words: Pick<AvatarLabels, 'pair' | 'others'>) => {
  const named = names.filter(Boolean) as string[];
  if (rest > 0) return words.others(named.join(', '), rest);
  const last = named[named.length - 1] ?? '';
  if (named.length < 2) return last;
  // A function, so a name with a `$` in it goes in as written.
  return words.pair.replace('{names}', () => named.slice(0, -1).join(', ')).replace('{last}', () => last);
};

/** An avatar's box: a circle, or a square with corners in proportion, up to `maxRadius`. */
export const getAvatarBox = (side: number, circle: boolean, maxRadius: number): ViewStyle => ({
  width: side,
  height: side,
  borderRadius: circle ? side / 2 : Math.min(maxRadius, side * AVATAR_LOOK.corner),
});

/** Initials (or "+N") sized to the avatar. */
export const getInitialsSize = (side: number, scale: number): TextStyle => ({ fontSize: side * scale });

/** How far each avatar after the first tucks under the one before. */
export const getTuck = (index: number, side: number, overlap: number): ViewStyle | undefined =>
  index > 0 ? { marginStart: -side * overlap } : undefined;

/** How far in from the corner of its box a circle's edge is, as a share of the side. */
const CIRCLE_CORNER = (1 - Math.SQRT1_2) / 2;

/** The status dot's box, with the gap around it. On a big avatar it moves in from the corner, to stay on the circle's edge. */
export const getStatusBox = (side: number): ViewStyle => {
  const size = Math.min(STATUS_DOT.max, Math.max(STATUS_DOT.min, Math.round(side * STATUS_DOT.scale))) + STATUS_DOT.ring * 2;
  const inset = Math.max(-STATUS_DOT.ring, Math.floor(side * CIRCLE_CORNER - size / 2));
  return {
    width: size,
    height: size,
    borderRadius: size / 2,
    bottom: inset,
    end: inset,
  };
};
