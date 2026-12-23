/** The browser's parts the player uses: the package is typed for React Native, without the DOM. */
export interface WebMixer {
  state: string;
  destination: object;
  resume: () => Promise<void>;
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
  AudioContext?: new () => WebMixer;
  document?: { addEventListener: Listen; removeEventListener: Listen };
  navigator?: {
    userActivation?: { hasBeenActive: boolean };
    vibrate?: (pattern: number | number[]) => boolean;
  };
  requestIdleCallback?: (run: () => void, options: { timeout: number }) => number;
}
