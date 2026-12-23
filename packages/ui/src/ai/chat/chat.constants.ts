import type { ChatLook } from './chat.types';

export const MESSAGE_FROM = {
  /** The person using the app: at the end, in the primary color */
  me: 'me',
  /** Anyone else, or an assistant: at the start, on a surface */
  them: 'them',
} as const;

export const MESSAGE_VARIANT = {
  /** In a bubble, on its sender's side */
  bubble: 'bubble',
  /** Text on the page, across the whole thread: how an assistant's answers read best */
  plain: 'plain',
} as const;

export const CHAT_LOOK: ChatLook = { radius: 16, tailRadius: 4, mine: 'primary', theirs: 'surface' };

/** The widest a bubble grows, as a share of the thread. */
export const BUBBLE_MAX_WIDTH = '80%';
/** How far off its place a new bubble starts, in points: toward its sender, and below. */
export const BUBBLE_ARRIVE = { x: 16, y: 10 } as const;

/** The block after the last letter of a message that is still being written, in points; its height is a share of the text's size. */
export const STREAM_CURSOR = { width: 7, height: 0.95, radius: 2, gap: 2, opacity: 0.8 } as const;

/** An event's line between messages: its text's size, the line height as a share of it, and the box, in points. */
export const STATUS_LOOK = { fontSize: 11.5, lineHeight: 1.4, radius: 12, gap: 6, paddingHorizontal: 12, paddingVertical: 10 } as const;

/** Points from its end where a thread still counts as being there; and what it grows by at once that it glides over, a new message rather than a word. */
export const THREAD_FOLLOW = { slack: 24, glide: 32 } as const;
