import { comboboxProps, KEEP_FOCUS, optionElement } from './listbox.utils';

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
