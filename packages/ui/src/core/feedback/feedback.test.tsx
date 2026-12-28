import { fireEvent, render, screen } from '@testing-library/react-native';

import { Touchable } from '@/core/primitives/Touchable';
import { PatineProvider } from '@/core/theme/ThemeProvider';
import { SegmentedControl } from '@/inputs/segmented/SegmentedControl';
import {
  canPlayHaptics,
  canPlaySounds,
  feedbackCount,
  getFeedback,
  giveFeedback,
  giveTick,
  isSoundOn,
  playHaptic,
  playSound,
  setFeedback,
  watchFeedback,
} from './feedback';
import { EVENTS, FAST_TICK_VOLUME, NEWS_GAP_MS, SAMPLE_RATE } from './feedback.constants';
import type { FeedbackEvent, SoundName } from './feedback.types';
import { SOUNDS } from './sound.constants';
import { synth, toWav } from './sound.utils';

const NAMES = Object.keys(SOUNDS) as SoundName[];
const sound = jest.fn();
const haptic = jest.fn();
const heard = () => sound.mock.calls.map(([name]) => name);

let now = 1_000_000;
const pass = (ms: number) => {
  now += ms;
};

beforeEach(() => {
  pass(10_000);
  jest.spyOn(Date, 'now').mockImplementation(() => now);
  sound.mockClear();
  haptic.mockClear();
  setFeedback({ playSound: sound, playHaptic: haptic });
});
afterEach(() => {
  jest.restoreAllMocks();
  setFeedback({
    playSound: undefined,
    playHaptic: undefined,
    sound: undefined,
    haptics: undefined,
    volume: undefined,
    strength: undefined,
  });
});

describe('the sounds', () => {
  it.each(NAMES)('%s is short, audible and never clips', (name) => {
    const samples = synth(SOUNDS[name]);
    const peak = samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
    expect(samples.length / SAMPLE_RATE).toBeLessThan(0.6);
    expect(peak).toBeGreaterThan(0.1);
    expect(peak).toBeLessThan(1);
    expect(Math.abs(samples[samples.length - 1] ?? 1)).toBeLessThan(0.02);
  });

  it('writes a WAV file a player can read', () => {
    const wav = toWav(synth(SOUNDS.tick));
    expect(String.fromCharCode(...wav.slice(0, 4))).toBe('RIFF');
    expect(new DataView(wav.buffer).getUint32(24, true)).toBe(SAMPLE_RATE);
    expect(wav.length).toBe(44 + synth(SOUNDS.tick).length * 2);
  });
});

describe('giveFeedback', () => {
  it.each(Object.keys(EVENTS) as FeedbackEvent[])('%s has a sound and a haptic', (event) => {
    giveFeedback(event);
    expect(heard()).toEqual([EVENTS[event].sound]);
    expect(haptic).toHaveBeenCalledWith(EVENTS[event].haptic, { strength: 0.5 });
  });

  it.each(['success', 'error'] as const)('tells a %s once, when a button and its toast both say it', (event) => {
    giveFeedback(event);
    pass(600);
    giveFeedback(event);
    expect(sound).toHaveBeenCalledTimes(1);
    expect(haptic).toHaveBeenCalledTimes(1);
    pass(NEWS_GAP_MS);
    giveFeedback(event);
    expect(sound).toHaveBeenCalledTimes(2);
  });

  it('drops a sound asked for again too soon, and keeps haptics from running together', () => {
    giveFeedback('tick');
    pass(10);
    giveFeedback('tick');
    pass(20);
    giveFeedback('tick');
    expect(heard()).toEqual(['tick', 'tick']);
    expect(haptic).toHaveBeenCalledTimes(1);
  });

  it('plays a sound of your own by its name, made once, under the same switch', () => {
    const own = { name: 'own-click', voices: SOUNDS.tap };
    playSound(own, { rate: 1.1 });
    pass(100);
    playSound(own);
    setFeedback({ sound: false });
    pass(100);
    playSound(own);
    expect(heard()).toEqual(['own-click', 'own-click']);
    const [first, again] = sound.mock.calls.map(([, samples]) => samples());
    expect(first).toEqual(synth(SOUNDS.tap));
    expect(again).toBe(first);
  });

  it('starts quiet until the app says how loud', () => {
    playSound('tap', { volume: 0.8 });
    expect(sound.mock.calls[0]?.[2]).toEqual({ volume: 0.24, rate: 1 });
  });

  it('is turned down by the app’s volume, and off one at a time', () => {
    setFeedback({ playSound: sound, playHaptic: haptic, volume: 0.5 });
    playSound('tap', { volume: 0.8 });
    expect(sound.mock.calls[0]?.[2]).toEqual({ volume: 0.4, rate: 1 });
    pass(100);
    setFeedback({ playSound: sound, playHaptic: haptic, sound: false });
    giveFeedback('press');
    expect(sound).toHaveBeenCalledTimes(1);
    expect(haptic).toHaveBeenCalledTimes(1);
    pass(100);
    setFeedback({ sound: undefined, volume: undefined, haptics: false });
    giveFeedback('press');
    expect(sound).toHaveBeenCalledTimes(2);
    expect(haptic).toHaveBeenCalledTimes(1);
  });

  it('is as strong as the app says, times what is asked of one haptic, and still at nothing', () => {
    playHaptic('light');
    pass(100);
    setFeedback({ strength: 0.8 });
    giveFeedback('press', { strength: 0.5 });
    pass(100);
    giveTick(0.5, { strength: 0 });
    pass(100);
    setFeedback({ strength: 0 });
    playHaptic('medium');
    expect(haptic.mock.calls).toEqual([
      ['light', { strength: 0.5 }],
      ['light', { strength: 0.4 }],
    ]);
  });

  it('tells who watches of every change, and says what can be heard and felt', () => {
    const seen = jest.fn();
    const stop = watchFeedback(seen);
    setFeedback({ volume: 0.2 });
    stop();
    setFeedback({ volume: 0.3 });
    expect(seen).toHaveBeenCalledTimes(1);
    expect([canPlaySounds(), canPlayHaptics()]).toEqual([true, true]);
    setFeedback({ playSound: undefined, playHaptic: undefined });
    expect([canPlaySounds(), canPlayHaptics()]).toEqual([false, false]);
  });

  it('makes no sound until the app asks: with `sound`, or with a player of its own', () => {
    expect(isSoundOn()).toBe(true);
    setFeedback({ playSound: undefined });
    expect(isSoundOn()).toBe(false);
    setFeedback({ volume: 0.3 });
    expect(isSoundOn()).toBe(false);
    setFeedback({ sound: true });
    expect(isSoundOn()).toBe(true);
    setFeedback({ sound: false, playSound: sound });
    expect(isSoundOn()).toBe(false);
  });

  it('lets how it went be felt right after the press that asked', () => {
    giveFeedback('press');
    giveFeedback('error');
    expect(haptic.mock.calls.map(([name]) => name)).toEqual(['light', 'error']);
  });

  it('changes only what it is told, so a mute keeps the players and a player keeps the mute', () => {
    setFeedback({ sound: false });
    giveFeedback('press');
    expect(heard()).toEqual([]);
    expect(haptic).toHaveBeenCalledTimes(1);
    expect(getFeedback()).toMatchObject({ sound: false, playSound: sound, playHaptic: haptic });
    setFeedback({ sound: undefined });
    pass(1000);
    giveFeedback('press');
    expect(heard()).toEqual(['tap']);
  });

  it('climbs in pitch along a scale, and goes quieter in a fast spin', () => {
    giveTick(0);
    pass(200);
    giveTick(1);
    pass(30);
    giveTick(1);
    const [low, high, fast] = sound.mock.calls.map(([, , options]) => options);
    expect(high.rate).toBeGreaterThan(low.rate);
    expect(fast.volume).toBeCloseTo(high.volume * FAST_TICK_VOLUME);
  });
});

describe('a press', () => {
  it('answers with the press sound, or the event it is given', async () => {
    await render(<Touchable role="button" aria-label="Save" onPress={() => {}} />);
    await fireEvent.press(screen.getByRole('button'));
    await screen.rerender(<Touchable role="button" aria-label="Save" onPress={() => {}} feedback="send" />);
    await fireEvent.press(screen.getByRole('button'));
    await screen.rerender(<Touchable role="button" aria-label="Save" onPress={() => {}} feedback={false} />);
    await fireEvent.press(screen.getByRole('button'));
    expect(heard()).toEqual(['tap', 'send']);
  });

  it('says that the picked one of several is picked already', async () => {
    const tree = (picked: boolean) => (
      <>
        <Touchable role="radio" aria-checked={picked} aria-label="Flat" onPress={() => {}} />
        <Touchable role="tab" aria-selected={picked} aria-label="Home" onPress={() => {}} />
        <Touchable role="checkbox" aria-checked={picked} aria-label="Wi-Fi" onPress={() => {}} />
      </>
    );
    const pressAll = async () => {
      for (const name of ['Flat', 'Home', 'Wi-Fi']) {
        pass(100);
        await fireEvent.press(screen.getByLabelText(name));
      }
    };
    await render(tree(false));
    await pressAll();
    await screen.rerender(tree(true));
    await pressAll();
    expect(heard()).toEqual(['tap', 'tap', 'tap', 'dull', 'dull', 'tap']);
  });

  it('stays quiet when what it did had an answer of its own', async () => {
    await render(<Touchable role="button" aria-label="Wi-Fi" onPress={() => giveFeedback('on')} />);
    await fireEvent.press(screen.getByRole('button'));
    expect(heard()).toEqual(['on']);
  });
});

describe('a segmented control', () => {
  it('picks with one sound, and answers the picked one with another', async () => {
    const items = ['3D', 'Flat'].map((label) => ({
      label,
      value: label,
    }));
    await render(<SegmentedControl items={items} defaultValue="3D" />);
    await fireEvent.press(screen.getByLabelText('Flat'));
    pass(100);
    await fireEvent.press(screen.getByLabelText('Flat'));
    expect(heard()).toEqual(['select', 'dull']);
  });
});

describe('PatineProvider', () => {
  it('turns feedback off for the app, and back to the default when it goes', async () => {
    const { unmount } = await render(
      <PatineProvider feedback={false}>
        <Touchable role="button" aria-label="Save" onPress={() => {}} />
      </PatineProvider>
    );
    const before = feedbackCount();
    await fireEvent.press(screen.getByRole('button'));
    expect(feedbackCount()).toBe(before + 1);
    expect(sound).not.toHaveBeenCalled();
    await unmount();
  });

  it('leaves the app’s setting alone when it has none of its own', async () => {
    await render(
      <PatineProvider>
        <Touchable role="button" aria-label="Save" onPress={() => {}} />
      </PatineProvider>
    );
    await fireEvent.press(screen.getByRole('button'));
    expect(heard()).toEqual(['tap']);
  });
});
