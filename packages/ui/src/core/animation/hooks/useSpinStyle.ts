import type { ViewStyle } from 'react-native';

import { useAngleStyle } from './useAngleStyle';
import { useTurning } from './useTurning';

/** Turns at an even pace on the UI thread, one turn every `period` ms, while `active`. Still when reducing motion. */
export const useSpinStyle = (active: boolean, period: number): ViewStyle => useAngleStyle(useTurning(active, period), 360);
