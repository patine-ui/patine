import { Text } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { BottomSheet } from '@/overlays/sheet/BottomSheet';

let mockWeb = true;
jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  get IS_WEB() {
    return mockWeb;
  },
}));

// It listens to the page, which a test hasn't got.
jest.mock('@/overlays/sheet/hooks/useSheetWheel', () => ({ useSheetWheel: () => {} }));

const sheet = (props: object) => (
  <BottomSheet open onOpenChange={onOpenChange} presentation="bottomSheet" {...props}>
    <Text>Body</Text>
  </BottomSheet>
);
const onOpenChange = jest.fn();

describe('the way out of a sheet for a keyboard', () => {
  afterEach(() => {
    mockWeb = true;
    onOpenChange.mockClear();
  });

  it('is one Close on the web, in the Tab order, that closes it', async () => {
    await render(sheet({}));
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close.props.tabIndex).not.toBe(-1);
    await fireEvent.press(close);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('is left out where a sheet has its own ✕ or Cancel', async () => {
    await render(sheet({ presentation: 'modal' }));
    // The ✕ and the backdrop.
    expect(screen.getAllByLabelText('Close')).toHaveLength(2);
    await render(sheet({ showCloseButton: false }));
    expect(screen.getAllByLabelText('Close')).toHaveLength(1);
  });

  it('stays the backdrop on phones', async () => {
    mockWeb = false;
    await render(sheet({}));
    expect(screen.getByLabelText('Close')).toBeTruthy();
    expect(screen.queryByText('Close')).toBeNull();
  });
});
