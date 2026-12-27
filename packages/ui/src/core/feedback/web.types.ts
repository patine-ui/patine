/** The browser's parts the player uses: the package is typed for React Native, without the DOM. */
export interface WebMixer {
  state: string;
  destination: object;
  resume: () => Promise<void>;
  close: () => Promise<void>;
  /** Chrome's: picks the speaker, '' for the usual one */
  setSinkId?: (id: string) => Promise<void>;
  createBuffer: (channels: number, length: number, rate: number) => WebBuffer;
  createBufferSource: () => {
    buffer: WebBuffer | null;
    playbackRate: { value: number };
    connect: <T extends object>(to: T) => T;
    start: () => void;
  };
  createGain: () => {
    gain: { value: number };
    connect: <T extends object>(to: T) => T;
  };
}

export interface WebBuffer {
  getChannelData: (channel: number) => Float32Array;
}

type Listen = (type: string, listener: () => void, options?: boolean | { capture: boolean; passive: boolean }) => void;

export interface WebPage {
  AudioContext?: { new (options?: { sinkId: { type: 'none' } }): WebMixer; prototype: WebMixer };
  document?: {
    addEventListener: Listen;
    removeEventListener: Listen;
    /** Chrome's */
    featurePolicy?: { allowsFeature: (name: string) => boolean };
  };
  performance: { now: () => number };
  navigator?: {
    userActivation?: { hasBeenActive: boolean };
    vibrate?: (pattern: number | number[]) => boolean;
  };
  requestIdleCallback?: (run: () => void, options: { timeout: number }) => number;
}
