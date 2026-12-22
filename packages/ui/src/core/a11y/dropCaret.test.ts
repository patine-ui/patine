import { dropCaret } from './keyboard.utils';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

const page = globalThis as { getSelection?: () => { isCollapsed: boolean; removeAllRanges: () => void } };

describe('dropCaret', () => {
  afterEach(() => {
    page.getSelection = undefined;
  });

  it.each([
    ['drops a caret', true, 1],
    ['leaves selected text', false, 0],
  ])('%s', (_, isCollapsed, times) => {
    const removeAllRanges = jest.fn();
    page.getSelection = () => ({
      isCollapsed,
      removeAllRanges,
    });
    dropCaret();
    expect(removeAllRanges).toHaveBeenCalledTimes(times);
  });
});
