import { isReducedMotion } from '@/core/animation/motion.utils';
import { hasFinePointer } from '@/core/hooks/useFinePointer';
import { LEAST_VIBRATION, SAMPLE_RATE, VIBRATIONS } from './feedback.constants';
import type { DefaultPlayers, PlayOptions } from './feedback.types';
import { scalePulses } from './haptics.utils';
import type { WebBuffer, WebMixer, WebPage } from './web.types';

const MASTER = 0.6;
/** A sound that waited longer than this for the speaker is dropped: late, it belongs to nothing on the screen. */
const LATE_MS = 80;
/** Long enough for what the first press set moving to come to rest. */
const SETTLE_MS = 1000;

const page = globalThis as unknown as WebPage;

let context: WebMixer | undefined;
/** Settles once the mixer plays through the machine's speaker; none is left to wait for after that. */
let speaker: Promise<unknown> | undefined;
/** Set by the first tap or key: from then on the browser lets the mixer play. */
let awake = false;
let listening = false;
const buffers = new Map<string, WebBuffer>();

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

/** A press on the page around a frame counts for the frame too, but no event in it says so. */
const wakeIfPressed = () => {
  if (page.navigator?.userActivation?.hasBeenActive) wake();
};

const open = () => {
  if (context || !page.AudioContext) return;
  makeMixer(page.AudioContext);
  for (const type of GESTURES) page.document?.addEventListener(type, wake, true);
  wakeIfPressed();
};

const openWhenQuiet = () => {
  if (page.requestIdleCallback) page.requestIdleCallback(open, { timeout: 1000 });
  else setTimeout(open, 200);
};

const onSign = () => {
  for (const type of SIGNS) page.document?.removeEventListener(type, onSign, true);
  setTimeout(openWhenQuiet, SETTLE_MS);
};

/** Chrome, on a page that isn't secure or whose Permissions-Policy forbids choosing a speaker: only the slow way in is left. */
const stopsThePage = (Mixer: NonNullable<WebPage['AudioContext']>) => {
  const policy = page.document?.featurePolicy;
  return !!policy && !('setSinkId' in Mixer.prototype && policy.allowsFeature('speaker-selection'));
};

/**
 * Opens the mixer before anyone presses, so that the first press is heard: the speaker takes a quarter of a second to answer, and on a
 * touch screen the first tap is also the first sign of a visitor. Where opening it stops the page, it waits for that sign, and
 * for the first press to be over: the first sounds are missed there. Either way a browser keeps it silent until a tap or a key wakes it.
 */
export const prepare = () => {
  if (listening || !page.AudioContext || !page.document) return;
  listening = true;
  if (!stopsThePage(page.AudioContext)) openWhenQuiet();
  else for (const type of SIGNS) page.document.addEventListener(type, onSign, { capture: true, passive: true });
};

const sound = (name: string, samples: () => Float32Array, { volume = 1, rate = 1 }: PlayOptions) => {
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
export const defaultPlayers: DefaultPlayers = {
  playSound: (name, samples, options) => {
    wakeIfPressed();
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
  playHaptic: (name, { strength }) => {
    // A browser refuses a vibration before the first tap, and says so in the console.
    if (!page.navigator?.vibrate || !hasGesture() || isReducedMotion()) return;
    page.navigator.vibrate(scalePulses(VIBRATIONS[name], strength, { least: LEAST_VIBRATION }));
  },
  // Chrome has `vibrate` on a laptop too, where nothing moves.
  canPlayHaptics: () => !!page.navigator?.vibrate && !hasFinePointer() && !isReducedMotion(),
};
