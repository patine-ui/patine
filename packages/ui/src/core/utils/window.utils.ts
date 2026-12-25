import { Dimensions, NativeModules, Platform, StatusBar } from 'react-native';

import { PLATFORM } from '@/core/core.constants';

/**
 * Android gives the keyboard's place, and one in a modal over the whole screen, from the top of the screen; but a view's from
 * under the status bar, unless the app is drawn edge to edge. This is the difference.
 */
export const aboveWindow = () =>
  Platform.OS === PLATFORM.android && !NativeModules.DeviceInfo?.getConstants?.().isEdgeToEdge ? (StatusBar.currentHeight ?? 0) : 0;

/** No system bar is taller. A window shorter than the screen by more is one of two on it. */
const TALLEST_BAR = 64;

/**
 * How tall Android's bar under an app is, when the app stops above it. 0 when the app is drawn edge to edge, where only its
 * safe-area insets say so, and on iOS and the web.
 */
export const barUnder = (windowHeight: number) => {
  const above = aboveWindow();
  const bar = above ? Dimensions.get('screen').height - windowHeight - above : 0;
  return bar > 0 && bar <= TALLEST_BAR ? bar : 0;
};
