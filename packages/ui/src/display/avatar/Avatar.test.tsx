import { Text } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { Avatar } from './Avatar';
import { FALLBACK_DELAY_MS } from './avatar.constants';

describe('Avatar', () => {
  it('shows initials without a picture, named for screen readers', async () => {
    await render(<Avatar name="Ada Lovelace" testID="avatar" />);
    expect(screen.getByText('AL', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByTestId('avatar').props['aria-label']).toBe('Ada Lovelace');
  });

  it('shows the picture, and falls back to initials when it fails', async () => {
    await render(<Avatar name="Ada Lovelace" src="https://example.com/ada.png" testID="avatar" />);
    expect(screen.queryByText('AL', { includeHiddenElements: true })).toBeNull();
    await fireEvent(screen.getByTestId('avatar-image'), 'error');
    expect(screen.getByText('AL', { includeHiddenElements: true })).toBeTruthy();
  });

  it('tries again when the picture changes after a failed one', async () => {
    await render(<Avatar name="Ada Lovelace" src="https://example.com/gone.png" testID="avatar" />);
    await fireEvent(screen.getByTestId('avatar-image'), 'error');
    expect(screen.queryByTestId('avatar-image')).toBeNull();
    await screen.rerender(<Avatar name="Ada Lovelace" src="https://example.com/ada.png" testID="avatar" />);
    expect(screen.getByTestId('avatar-image')).toBeTruthy();
  });

  it('shows the initials while a slow picture loads', async () => {
    jest.useFakeTimers();
    await render(<Avatar name="Ada Lovelace" src="https://example.com/ada.png" testID="avatar" />);
    await act(async () => {
      jest.advanceTimersByTime(FALLBACK_DELAY_MS);
    });
    expect(screen.getByText('AL', { includeHiddenElements: true })).toBeTruthy();
    await fireEvent(screen.getByTestId('avatar-image'), 'load');
    expect(screen.queryByText('AL', { includeHiddenElements: true })).toBeNull();
    jest.useRealTimers();
  });

  it('reads the status after the name, and draws a fallback of your own', async () => {
    await render(<Avatar name="Design" status="away" fallback={<Text>icon</Text>} />);
    expect(screen.getByRole('img', { name: 'Design, away' })).toBeTruthy();
    expect(screen.getByText('icon', { includeHiddenElements: true })).toBeTruthy();
  });
});
