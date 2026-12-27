import { clamp01 } from '@/core/utils/track.utils';
import {
  DEFAULT_STRENGTH,
  DEFAULT_VOLUME,
  EVENTS,
  FAST_TICK_MS,
  FAST_TICK_VOLUME,
  HAPTIC_GAP_MS,
  NEWS_GAP_MS,
  STEP_PITCH,
  TICK_PITCH,
} from './feedback.constants';
import type {
  CustomSound,
  FeedbackEvent,
  GiveOptions,
  HapticName,
  HapticOptions,
  PlayOptions,
  ScopedFeedback,
  SoundName,
  SoundVoice,
} from './feedback.types';
import { createMix, lengthOf } from './mix.utils';
import { defaultPlayers } from './player';
import { getFeedback, isSoundOn } from './settings';
import { MIN_GAP_MS, SOUNDS } from './sound.constants';
import { synth } from './sound.utils';

export { canPlayHaptics, canPlaySounds, getFeedback, isSoundOn, setFeedback, watchFeedback } from './settings';

let given = 0;
let felt = 0;
let hapticAt = 0;
let tickedAt = 0;
const last = new Map<string, number>();
const told = new Map<FeedbackEvent, number>();
const mix = createMix();
const samples = new Map<string, Float32Array>();

const samplesOf = (name: string, voices: SoundVoice[]) => {
  const made = samples.get(name) ?? synth(voices);
  samples.set(name, made);
  return made;
};

/** How many times something has answered so far: a press compares it before and after, and stays quiet when its handler spoke. */
export const feedbackCount = () => given;

/** How many of those asked for a haptic, given or not: one that is turned off is not to be made up for. */
export const hapticCount = () => felt;

/** What gives the feedback, with the options of the scope it is given in. They are read each time. */
export const createFeedback = (scope: () => ScopedFeedback = () => ({})) => {
  const playSound = (sound: SoundName | CustomSound, { volume = 1, rate = 1 }: PlayOptions = {}) => {
    given += 1;
    const app = getFeedback();
    const own = scope();
    const player = app.playSound ?? defaultPlayers.playSound;
    const full = clamp01(own.volume ?? app.volume ?? DEFAULT_VOLUME);
    const loud = volume * full;
    if (!isSoundOn() || app.volume === 0 || own.sound === false || !player || loud === 0) return;
    const name = typeof sound === 'string' ? sound : sound.name;
    const now = Date.now();
    if (now - (last.get(name) ?? 0) < MIN_GAP_MS) return;
    last.set(name, now);
    const voices = typeof sound === 'string' ? SOUNDS[sound] : sound.voices;
    player(name, () => samplesOf(name, voices), { volume: mix(loud, full, lengthOf(voices) / rate, now), rate });
  };

  const playHaptic = (name: HapticName, { strength = 1 }: HapticOptions = {}) => {
    felt += 1;
    const app = getFeedback();
    const own = scope();
    const player = app.playHaptic ?? defaultPlayers.playHaptic;
    const strong = strength * clamp01(own.strength ?? app.strength ?? DEFAULT_STRENGTH);
    if (app.haptics === false || app.strength === 0 || own.haptics === false || !player || strong === 0) return;
    const now = Date.now();
    // How it went is news, even right after the press that asked.
    if (name !== 'success' && name !== 'error' && now - hapticAt < HAPTIC_GAP_MS) return;
    hapticAt = now;
    player(name, { strength: strong });
  };

  const giveFeedback = (event: FeedbackEvent, { volume = 1, rate = 1, strength }: GiveOptions = {}) => {
    const { sound, volume: own, haptic } = EVENTS[event];
    if (event === 'success' || event === 'error') {
      const now = Date.now();
      if (now - (told.get(event) ?? 0) < NEWS_GAP_MS) {
        given += 1;
        felt += 1;
        return;
      }
      told.set(event, now);
    }
    playSound(sound, { volume: own * volume, rate });
    playHaptic(haptic, { strength });
  };

  const giveStep = (by: number, options?: Omit<GiveOptions, 'rate'>) =>
    giveFeedback('tick', { ...options, rate: by > 0 ? STEP_PITCH.up : STEP_PITCH.down });

  const giveTick = (at = 0.5, { volume = 1, strength }: Omit<GiveOptions, 'rate'> = {}) => {
    const now = Date.now();
    const fast = now - tickedAt < FAST_TICK_MS;
    tickedAt = now;
    giveFeedback('tick', {
      strength,
      volume: volume * (fast ? FAST_TICK_VOLUME : 1),
      rate: TICK_PITCH.low + TICK_PITCH.span * clamp01(at),
    });
  };

  return {
    scope,
    playSound,
    playHaptic,
    giveFeedback,
    giveStep,
    giveTick,
  };
};

/** Outside every scope: the app's own. */
export const appFeedback = createFeedback();

/** Plays one of the library's sounds by name, or one of your own, if sounds are on. Safe to call from anywhere, as often as a gesture likes. */
export const playSound = appFeedback.playSound;

/** Does one of the library's haptics by name, if haptics are on and there is something to do them with. */
export const playHaptic = appFeedback.playHaptic;

/**
 * Answers a hand: the event's sound and its haptic. Only for what a person did, or a message that arrives (a toast); never for a
 * value that changed from code. In a component, `useFeedback` gives the same function with the scope round it.
 */
export const giveFeedback = appFeedback.giveFeedback;

/** One step up or down: a stepper, a number field. Up sounds higher. */
export const giveStep = appFeedback.giveStep;

/** One value passing under the hand, `at` 0 to 1 of the way along: higher as it climbs, and quieter in a fast spin. */
export const giveTick = appFeedback.giveTick;
