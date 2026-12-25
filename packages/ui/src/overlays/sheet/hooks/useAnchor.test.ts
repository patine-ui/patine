import { type HostInstance, Platform, StatusBar } from 'react-native';

import { act, renderHook } from '@testing-library/react-native';

import { useAnchor, useModalRoot } from './useAnchor';

describe('useAnchor', () => {
  it('has no anchor until measured', async () => {
    const { result } = await renderHook(() => useAnchor());
    expect(result.current.rect).toBeNull();
    await act(() => result.current.measure());
    expect(result.current.rect).toBeNull();
  });

  it('stores the measured view in window coordinates', async () => {
    const { result } = await renderHook(() => useAnchor());
    result.current.ref.current = {
      measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => callback(16, 100, 300, 48),
    } as unknown as HostInstance;
    await act(() => result.current.measure());
    expect(result.current.rect).toEqual({
      x: 16,
      y: 100,
      width: 300,
      height: 48,
    });
  });
});

describe('useModalRoot', () => {
  afterEach(() => jest.restoreAllMocks());

  it('starts at the top of the screen, over an app that starts under the status bar', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const bar = StatusBar.currentHeight;
    StatusBar.currentHeight = 24;
    const { result } = await renderHook(() => useModalRoot());
    result.current.ref.current = {
      measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => callback(0, 0, 360, 800),
    } as unknown as HostInstance;
    await act(() => result.current.measure());
    StatusBar.currentHeight = bar;
    expect(result.current.rect).toEqual({ x: 0, y: -24, width: 360, height: 800 });
  });
});
