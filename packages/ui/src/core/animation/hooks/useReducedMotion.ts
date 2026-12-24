import { useSyncExternalStore } from 'react';

import { isReducedMotion, subscribeReducedMotion } from '@/core/animation/motion.utils';

// A server can't know, and react-native-web answers `true` there: the HTML would hold the still version, and hydrating it would fail.
const onServer = () => false;

/** Whether the user asked the OS to reduce motion; re-renders when they change it. */
export const useReducedMotion = () => useSyncExternalStore(subscribeReducedMotion, isReducedMotion, onServer);
