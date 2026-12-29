import type { WebElement } from '@/core/core.types';
import { comboboxProps, KEEP_FOCUS, optionElement, showOption } from './listbox.utils';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

describe('listbox', () => {
  it('points the text at the highlighted option only while the list is open', () => {
    expect(comboboxProps(true, 'list', 2)).toMatchObject({ 'aria-controls': 'list', 'aria-activedescendant': 'list-2' });
    expect(comboboxProps(true, 'list', -1)).toMatchObject({ 'aria-activedescendant': undefined });
    expect(comboboxProps(false, 'list', 2)).toMatchObject({ 'aria-controls': undefined, 'aria-activedescendant': undefined });
  });

  it('keeps the caret where it is on a press beside the text', () => {
    const preventDefault = jest.fn();
    KEEP_FOCUS.onMouseDown?.({ preventDefault });
    expect(preventDefault).toHaveBeenCalled();
  });

  it('finds no option that has not been drawn', () => {
    expect(optionElement('list', 90)).toBeNull();
  });
});

const inList = (rowTop: number, overflowY = 'auto') => {
  const view = { getComputedStyle: (element: { overflowY: string }) => element };
  const frame = { overflowY: 'hidden', scrollTop: 0, parentElement: null };
  const list = {
    overflowY,
    scrollTop: 50,
    parentElement: frame,
    getBoundingClientRect: () => ({
      top: 0,
      bottom: 100,
    }),
  };
  const row = {
    parentElement: list,
    ownerDocument: { defaultView: view },
    getBoundingClientRect: () => ({
      top: rowTop,
      bottom: rowTop + 40,
    }),
  };
  showOption(row as unknown as WebElement);
  return [list.scrollTop, frame.scrollTop];
};

describe('showOption', () => {
  it('scrolls the list to the row, never the boxes around it', () => {
    expect(inList(90)).toEqual([80, 0]);
    expect(inList(-20)).toEqual([30, 0]);
    expect(inList(30)).toEqual([50, 0]);
  });

  it('leaves everything alone for a row in no scrolling list, such as in a sheet still below its frame', () => {
    expect(inList(900, 'visible')).toEqual([50, 0]);
  });
});
