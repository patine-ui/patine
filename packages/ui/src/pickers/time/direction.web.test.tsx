import { render, screen } from '@testing-library/react-native';

import { PatineProvider } from '@/core/theme/ThemeProvider';
import { DateTimePicker } from '@/pickers/datetime';
import { TimePicker } from './TimePicker';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

type Node = ReturnType<typeof screen.toJSON> | string;

/** The columns as they are seen, from the left: a row goes from the right unless a view round it says left to right. */
const seen = () => {
  const columns = (node: Node, dir: 'ltr' | 'rtl'): string[] => {
    if (!node || typeof node === 'string') return [];
    const { testID, style } = node.props;
    const own = Object.assign({}, ...[style].flat(9).filter(Boolean));
    const at = own.writingDirection ?? own.direction ?? dir;
    const name = /^time-(day|hour|minute|second|period)$/.exec(testID ?? '')?.[1];
    if (name) return [name];
    const inside = (node.children ?? []).map((child) => columns(child as Node, at));
    return (at === 'rtl' && own.flexDirection === 'row' ? inside.reverse() : inside).flat();
  };
  return [screen.toJSON()].flat().flatMap((root) => columns(root as Node, 'rtl'));
};

const at = new Date(2026, 9, 25, 14, 30);

describe('a clock right to left on the web', () => {
  it.each(['wheel', 'list'] as const)(
    'keeps hours left of minutes in a %s, with AM and PM where the language reads on to',
    async (display) => {
      const show = (locale: string, format: '12h' | '24h') => (
        <PatineProvider dir="rtl">
          <TimePicker value={at} display={display} locale={locale} format={format} testID="time" />
        </PatineProvider>
      );
      const { rerender } = await render(show('he', '24h'));
      expect(seen()).toEqual(['hour', 'minute']);
      await rerender(show('he', '12h'));
      expect(seen()).toEqual(['period', 'hour', 'minute']);
      await rerender(show('ar', '12h'));
      expect(seen()).toEqual(['period', 'hour', 'minute']);
      // Written first, it is on the side the row starts from.
      await rerender(show('ko', '12h'));
      expect(seen()).toEqual(['hour', 'minute', 'period']);
    }
  );

  it('keeps them so beside the day', async () => {
    await render(
      <PatineProvider dir="rtl">
        <DateTimePicker value={at} display="wheel" locale="he" format="12h" testID="time" />
      </PatineProvider>
    );
    expect(seen()).toEqual(['period', 'hour', 'minute', 'day']);
  });
});
