import type { FocusEvent } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import type { WebElement } from '@/core/core.types';
import { useModalFocus } from './useModalFocus';

const element = (tabindex: string, role = 'button') => ({
  focus: jest.fn(),
  getAttribute: (name: string) => ({ tabindex, role })[name] ?? null,
});
type Fake = ReturnType<typeof element>;

const DOCUMENT_POSITION = {
  before: 2,
  after: 4,
};
const backdrop = element('-1');
const first = element('0');
const last = element('0');
const opener = element('0');
const startEdge = element('0', 'presentation');
const endEdge = element('0', 'presentation');
const content = {
  contains: (node: Fake) => [backdrop, first, last].includes(node),
  querySelectorAll: () => [first, last],
  compareDocumentPosition: (node: Fake) => (node === endEdge ? DOCUMENT_POSITION.after : DOCUMENT_POSITION.before),
};

const openModal = async () => {
  const { result } = await renderHook(useModalFocus);
  const { contentProps, onShown } = result.current;
  contentProps.ref(content as unknown as WebElement);
  return {
    onShown,
    focus: (target: Fake, relatedTarget: Fake | null) =>
      act(async () => contentProps.onFocus({ nativeEvent: { target, relatedTarget } } as unknown as FocusEvent)),
  };
};

describe('useModalFocus', () => {
  beforeEach(() => jest.clearAllMocks());

  it('opens on the first control, not on the backdrop the trap picks', async () => {
    const modal = await openModal();
    modal.onShown();
    await modal.focus(backdrop, opener);
    expect(first.focus).toHaveBeenCalledTimes(1);
  });

  it('gives focus back to the field that asked for it, when the modal under it took it away', async () => {
    const modal = await openModal();
    await modal.focus(last, opener);
    modal.onShown();
    await modal.focus(backdrop, opener);
    expect(last.focus).toHaveBeenCalledTimes(1);
    expect(first.focus).not.toHaveBeenCalled();
  });

  it.each([
    ['the end', endEdge, first],
    ['the start', startEdge, last],
  ])('wraps to a control when Tab goes past %s', async (_, edge, control) => {
    const modal = await openModal();
    modal.onShown();
    await modal.focus(backdrop, edge);
    expect(control.focus).toHaveBeenCalledTimes(1);
  });

  it('leaves focus that comes back from a modal opened inside it', async () => {
    const modal = await openModal();
    modal.onShown();
    await modal.focus(last, first);
    await modal.focus(backdrop, opener);
    expect(first.focus).not.toHaveBeenCalled();
    expect(last.focus).not.toHaveBeenCalled();
  });
});
