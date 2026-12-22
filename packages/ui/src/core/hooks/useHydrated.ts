import { useSyncExternalStore } from 'react';

const subscribe = () => () => undefined;
const inApp = () => true;
const onServer = () => false;

/** False in the server's HTML and the page's first draw over it, so what only a browser can tell doesn't make them differ. */
export const useHydrated = () => useSyncExternalStore(subscribe, inApp, onServer);
