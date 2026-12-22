import type { ChatLook } from './chat.types';

export const MESSAGE_FROM = {
  /** The person using the app: at the end, in the primary color */
  me: 'me',
  /** Anyone else, or an assistant: at the start, on a surface */
  them: 'them',
} as const;

export const CHAT_LOOK: ChatLook = { radius: 16, tailRadius: 4, mine: 'primary', theirs: 'surface' };

/** The widest a bubble grows, as a share of the thread. */
export const BUBBLE_MAX_WIDTH = '80%';
