import type { Theme } from '@/core/theme/theme.types';
import { MESSAGE_FROM, THREAD_FOLLOW } from './chat.constants';
import type { ChatLook, MessageFrom } from './chat.types';

/** A bubble's fill and text color: sent bubbles on a primary fill read in `onPrimary`, everything else in `text`. */
export const getBubbleColors = (colors: Theme['colors'], look: ChatLook, from: MessageFrom) => {
  const fill = from === MESSAGE_FROM.me ? look.mine : look.theirs;
  return {
    background: colors[fill],
    text: fill === 'primary' ? colors.onPrimary : colors.text,
  };
};

/** The bubble's corners, with the small one at the bottom on the sender's side. */
export const getBubbleCorners = (look: ChatLook, from: MessageFrom) => ({
  borderTopStartRadius: look.radius,
  borderTopEndRadius: look.radius,
  borderBottomStartRadius: from === MESSAGE_FROM.them ? look.tailRadius : look.radius,
  borderBottomEndRadius: from === MESSAGE_FROM.me ? look.tailRadius : look.radius,
});

/** Whether a thread follows its newest message after a scroll: at its end it does, scrolled up it doesn't, and a move down on the way there changes nothing. */
export const followsAfterScroll = (following: boolean, { from, to, left }: { from: number; to: number; left: number }) => {
  if (left <= THREAD_FOLLOW.slack) return true;
  return to < from ? false : following;
};

/** The text to send: trimmed, or `null` when there's nothing to send or sending is blocked. */
export const getSendableText = (text: string, blocked: boolean): string | null => {
  const trimmed = text.trim();
  return blocked || trimmed.length === 0 ? null : trimmed;
};
