import { Dimensions, NativeModules, Platform, StatusBar } from 'react-native';

import { aboveWindow, barUnder } from './window.utils';

describe('the bars round an Android app', () => {
  const bar = StatusBar.currentHeight;
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'android');
    StatusBar.currentHeight = 21;
    jest.spyOn(Dimensions, 'get').mockReturnValue({ width: 360, height: 800, scale: 3, fontScale: 1 });
  });
  afterEach(() => {
    jest.restoreAllMocks();
    StatusBar.currentHeight = bar;
  });

  // Read off a Pixel 6 in Expo Go: three buttons, then the gesture line.
  it.each([
    [737, 42],
    [765, 14],
    [779, 0],
    // One of two apps on the screen
    [380, 0],
  ])('has a window of %i over a bar of %i', (window, under) => {
    expect(barUnder(window)).toBe(under);
  });

  it('has none that it knows of edge to edge, nor on iOS', () => {
    const { DeviceInfo } = NativeModules;
    jest.replaceProperty(NativeModules, 'DeviceInfo', { ...DeviceInfo, getConstants: () => ({ isEdgeToEdge: true }) });
    expect([aboveWindow(), barUnder(737)]).toEqual([0, 0]);
    jest.replaceProperty(NativeModules, 'DeviceInfo', DeviceInfo);
    jest.replaceProperty(Platform, 'OS', 'ios');
    expect([aboveWindow(), barUnder(737)]).toEqual([0, 0]);
  });
});
