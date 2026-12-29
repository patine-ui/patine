import { Image } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { PhotoField } from './PhotoField';
import type { PhotoUploadControls } from './photofield.types';

const source = { uri: 'file://me.jpg', width: 1000, height: 800 };
const pick = async () => source;
const press = (name: string) => act(async () => void fireEvent.press(screen.getByRole('button', { name })));

describe('PhotoField', () => {
  it('goes from choosing to done, and hands over the crop', async () => {
    const onValueChange = jest.fn();
    await render(<PhotoField onPick={pick} onValueChange={onValueChange} />);
    await press('Add a photo');
    await press('Use photo');
    expect(onValueChange).toHaveBeenCalledWith(source.uri, { source, crop: { x: 100, y: 0, width: 800, height: 800 } });
    await press('Remove');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole('button', { name: 'Add a photo' })).toBeTruthy();
    await press('Undo');
    expect(onValueChange).toHaveBeenLastCalledWith(source.uri, { source, crop: { x: 100, y: 0, width: 800, height: 800 } });
    expect(screen.getByRole('button', { name: 'Remove' })).toBeTruthy();
  });

  it('shows that a chosen picture is on its way while its size is read', async () => {
    let open = () => {};
    const getSize = jest.spyOn(Image, 'getSize').mockImplementation((_, done) => {
      open = () => done(1000, 800);
    });
    await render(<PhotoField onPick={async () => ({ uri: 'https://cdn.example/slow.jpg' })} />);
    await press('Add a photo');
    expect(screen.getByRole('progressbar')).toBeTruthy();
    // Nothing under the spinner: not the initials of the field's own name.
    expect(screen.queryByText('PP', { includeHiddenElements: true })).toBeNull();
    await act(async () => open());
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getByRole('button', { name: 'Use photo' })).toBeTruthy();
    getSize.mockRestore();
  });

  it('shows the percent, stops, and tries again', async () => {
    let controls: PhotoUploadControls | undefined;
    let fail = () => {};
    let succeed = (_address: string) => {};
    const onUpload = jest.fn(
      (_: unknown, next: PhotoUploadControls) =>
        new Promise<string>((resolve, reject) => {
          controls = next;
          fail = () => reject(new Error('offline'));
          succeed = resolve;
        })
    );
    const onValueChange = jest.fn();
    await render(<PhotoField onPick={pick} onUpload={onUpload} onValueChange={onValueChange} />);
    await press('Add a photo');
    await press('Use photo');
    await act(async () => controls?.onProgress(0.78));
    expect(screen.getByText('Uploading 78%')).toBeTruthy();
    await act(async () => fail());
    expect(screen.getByText('The upload stopped')).toBeTruthy();
    await press('Try again');
    await act(async () => succeed('https://cdn.example/me.jpg'));
    expect(onValueChange).toHaveBeenCalledWith('https://cdn.example/me.jpg', expect.objectContaining({ source }));
  });

  it('aborts an upload that is cancelled and keeps what was there', async () => {
    let signal: AbortSignal | undefined;
    const onValueChange = jest.fn();
    await render(
      <PhotoField
        onPick={pick}
        onValueChange={onValueChange}
        onUpload={(_, controls) => {
          signal = controls.signal;
          return new Promise<undefined>(() => {});
        }}
      />
    );
    await press('Add a photo');
    await press('Use photo');
    await press('Cancel');
    expect(signal?.aborted).toBe(true);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Add a photo' })).toBeTruthy();
  });

  it('keeps a controlled value until the app changes it', async () => {
    const onValueChange = jest.fn();
    await render(<PhotoField value="https://cdn.example/a.jpg" onPick={pick} onValueChange={onValueChange} />);
    await press('Remove');
    expect(onValueChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole('button', { name: 'Remove' })).toBeTruthy();
  });

  it('lays itself out as a card where there is room, and turns away a heavy file', async () => {
    const big = { ...source, fileSize: 2048 };
    const heavy = async () => big;
    await render(<PhotoField onPick={heavy} maxBytes={1024} testID="field" />);
    await act(async () => void fireEvent(screen.getByTestId('field'), 'layout', { nativeEvent: { layout: { width: 900 } } }));
    expect(screen.getByText('Profile photo')).toBeTruthy();
    await press('Add a photo');
    expect(screen.getByText('That picture is over 0 MB')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Use photo' })).toBeNull();
  });
});
