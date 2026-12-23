import { isReducedMotion } from '@/core/animation/motion.utils';
import { VIBRATIONS } from './feedback.constants';
import type { FeedbackOptions, PlayOptions, SoundName } from './feedback.types';
import { SAMPLE_RATE } from './sound.constants';
import type { WebBuffer, WebMixer, WebPage } from './web.types';

const MASTER = 0.6;
/** A sound that waited longer than this for the speaker is dropped: late, it belongs to nothing on the screen. */
const LATE_MS = 80;

const page = globalThis as unknown as WebPage;

let context: WebMixer | undefined;
/** Settles once the mixer plays through the machine's speaker; none is left to wait for after that. */
let speaker: Promise<unknown> | undefined;
/** Set by the first tap or key: from then on the browser lets the mixer play. */
let awake = false;
let listening = false;
const buffers = new Map<SoundName, WebBuffer>();

/** A press on a mouse is a gesture at once; on a touch screen the browser counts it only when the finger lifts. */
const GESTURES = ['pointerdown', 'pointerup', 'keydown'] as const;
/** Someone is here. */
const SIGNS = ['pointermove', 'touchstart', 'wheel', ...GESTURES] as const;

const hasGesture = () => page.navigator?.userActivation?.hasBeenActive !== false;

const wake = () => {
  if (awake || !context || !hasGesture()) return;
  awake = true;
  void context.resume();
  for (const type of GESTURES) page.document?.removeEventListener(type, wake, true);
};

/**
 * Chrome's `new AudioContext()` stops the page until the machine's speaker answers, up to a second on a busy one. A mixer with no
 * speaker is made at once, and is given the speaker without the page waiting. Other browsers ignore `sinkId` and make their usual one.
 */
const makeMixer = (Mixer: NonNullable<WebPage['AudioContext']>) => {
  const mixer = new Mixer({ sinkId: { type: 'none' } });
  context = mixer;
  if (!mixer.setSinkId) return;
  speaker = mixer.setSinkId('').catch(() => {
    // A page whose Permissions-Policy forbids choosing a speaker still has the usual one, at the usual price.
    void mixer.close();
    context = new Mixer();
    if (awake) void context.resume();
  });
  void speaker.then(() => {
    speaker = undefined;
  });
};

const open = () => {
  if (context || !page.AudioContext) return;
  makeMixer(page.AudioContext);
  for (const type of GESTURES) page.document?.addEventListener(type, wake, true);
  if (page.navigator?.userActivation?.hasBeenActive) wake();
};

const onSign = () => {
  for (const type of SIGNS) page.document?.removeEventListener(type, onSign, true);
  if (page.requestIdleCallback) page.requestIdleCallback(open, { timeout: 1000 });
  else setTimeout(open, 200);
};

/**
 * Opens the mixer in a quiet moment after someone's first move on the page: opening it costs a long frame, so not while the
 * page loads and not in the middle of the first press. A browser keeps it silent until a tap or a key, so the first of either
 * after that wakes it.
 */
export const prepare = () => {
  if (listening || !page.AudioContext || !page.document) return;
  listening = true;
  for (const type of SIGNS) page.document.addEventListener(type, onSign, { capture: true, passive: true });
};

const sound = (name: SoundName, samples: () => Float32Array, { volume = 1, rate = 1 }: PlayOptions) => {
  if (!context) return;
  let buffer = buffers.get(name);
  if (!buffer) {
    const data = samples();
    buffer = context.createBuffer(1, data.length, SAMPLE_RATE);
    buffer.getChannelData(0).set(data);
    buffers.set(name, buffer);
  }
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  gain.gain.value = volume * MASTER;
  source.connect(gain).connect(context.destination);
  source.start();
};

/** The browser's own mixer, and its vibration where it has one (Android). */
export const defaultPlayers: Pick<FeedbackOptions, 'playSound' | 'playHaptic'> = {
  playSound: (name, samples, options) => {
    if (!context || !awake) return;
    if (!speaker) {
      sound(name, samples, options);
      return;
    }
    const asked = page.performance.now();
    void speaker.then(() => {
      if (page.performance.now() - asked <= LATE_MS) sound(name, samples, options);
    });
  },
  playHaptic: (name) => {
    // A browser refuses a vibration before the first tap, and says so in the console.
    if (!page.navigator?.vibrate || !hasGesture() || isReducedMotion()) return;
    page.navigator.vibrate(VIBRATIONS[name]);
  },
};
