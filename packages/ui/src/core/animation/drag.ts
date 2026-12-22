import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';

/** Gives the one view inside it a gesture from `useDragGesture`. */
export const DragArea = GestureDetector;

/** Goes around whatever holds a `DragArea`; a modal needs its own, since it's a window apart from the app's. */
export const DragRoot = GestureHandlerRootView;
