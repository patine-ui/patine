import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { DEFAULT_LABELS } from '@/core/theme/labels.constants';
import { PhotoActions } from './PhotoActions';

const props = {
  shape: 'circle' as const,
  arriving: false,
  onCard: false,
  canPick: true,
  labels: DEFAULT_LABELS.photoField,
  onPick: jest.fn(),
  onRemove: jest.fn(),
};

describe('PhotoActions', () => {
  it('stands as two named buttons on a picture, and as one on a small one', async () => {
    const view = await render(<PhotoActions {...props} size={208} />);
    await act(async () => void fireEvent.press(screen.getByRole('button', { name: 'Remove' })));
    expect(props.onRemove).toHaveBeenCalled();
    await view.rerender(<PhotoActions {...props} size={96} />);
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Edit photo' })).toBeTruthy();
  });
});
