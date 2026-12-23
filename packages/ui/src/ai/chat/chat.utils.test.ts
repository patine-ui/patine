import { lightTheme } from '@/core/theme/theme.constants';
import { CHAT_LOOK } from './chat.constants';
import { followsAfterScroll, getBubbleColors, getBubbleCorners, getSendableText } from './chat.utils';

const { colors } = lightTheme;

describe('getBubbleColors', () => {
  it('fills my bubbles with the primary color and reads them in onPrimary', () => {
    expect(getBubbleColors(colors, CHAT_LOOK, 'me')).toEqual({
      background: colors.primary,
      text: colors.onPrimary,
    });
  });

  it('fills received bubbles quietly and reads them in the text color', () => {
    expect(getBubbleColors(colors, CHAT_LOOK, 'them')).toEqual({ background: colors.surface, text: colors.text });
  });
});

describe('getBubbleCorners', () => {
  it('puts the small corner on the sender’s side', () => {
    expect(getBubbleCorners(CHAT_LOOK, 'me')).toMatchObject({ borderBottomEndRadius: 4, borderBottomStartRadius: 16 });
    expect(getBubbleCorners(CHAT_LOOK, 'them')).toMatchObject({ borderBottomStartRadius: 4, borderBottomEndRadius: 16 });
  });
});

describe('getSendableText', () => {
  it('trims the text', () => {
    expect(getSendableText('  hi there \n', false)).toBe('hi there');
  });

  it('sends nothing when empty or blocked', () => {
    expect(getSendableText('   ', false)).toBeNull();
    expect(getSendableText('hi', true)).toBeNull();
  });
});

describe('followsAfterScroll', () => {
  it('follows at the end, stops on a scroll up, and is not put off by its own way down', () => {
    expect(followsAfterScroll(false, { from: 0, to: 590, left: 10 })).toBe(true);
    expect(followsAfterScroll(true, { from: 600, to: 400, left: 200 })).toBe(false);
    expect(followsAfterScroll(true, { from: 300, to: 400, left: 200 })).toBe(true);
    expect(followsAfterScroll(false, { from: 300, to: 400, left: 200 })).toBe(false);
  });
});
