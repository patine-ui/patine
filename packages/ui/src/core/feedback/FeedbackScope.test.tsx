import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '@/actions/button/Button';
import { Stepper } from '@/inputs/field/Stepper';
import { SegmentedControl } from '@/inputs/segmented/SegmentedControl';
import { Dialog } from '@/overlays/dialog/Dialog';
import { FeedbackScope, type FeedbackScopeProps, useFeedback } from './FeedbackScope';
import { playSound as giveSound, setFeedback } from './feedback';
import type { FeedbackOptions } from './feedback.types';

const playSound = jest.fn();
const playHaptic = jest.fn();
let now = 9_000_000;

const app = (options: FeedbackOptions = {}) => setFeedback({ playSound, playHaptic, volume: 0.5, strength: 0.5, ...options });

/** What was heard and felt since the last time, and how much of it. */
const given = () => {
  const [sounds, haptics] = [
    playSound.mock.calls.map(([, , { volume }]) => volume),
    playHaptic.mock.calls.map(([, { strength }]) => strength),
  ];
  playSound.mockClear();
  playHaptic.mockClear();
  return {
    sounds,
    haptics,
  };
};
const press = async (name: string) => {
  await fireEvent.press(screen.getByRole('button', { name }));
  return given();
};
const go = <Button onPress={() => {}}>Go</Button>;
const scoped = (props: Omit<FeedbackScopeProps, 'children'>) => <FeedbackScope {...props}>{go}</FeedbackScope>;

beforeEach(() => {
  // A second apart, so nothing is dropped as too soon.
  jest.spyOn(Date, 'now').mockImplementation(() => {
    now += 1000;
    return now;
  });
  app();
  given();
});
afterEach(() => {
  setFeedback({
    sound: undefined,
    playSound: undefined,
    playHaptic: undefined,
    volume: undefined,
    strength: undefined,
    haptics: undefined,
  });
  jest.restoreAllMocks();
});

const seen = new Set<unknown>();
const Own = () => {
  const { giveFeedback } = useFeedback();
  seen.add(giveFeedback);
  return (
    <Button feedback={false} onPress={() => giveFeedback('pop')}>
      Own
    </Button>
  );
};

const Mine = ({ does }: { does: (own: ReturnType<typeof useFeedback>) => void }) => {
  const own = useFeedback();
  return <Button onPress={() => does(own)}>Mine</Button>;
};

describe('a press that does something with a sound of its own', () => {
  it('is still felt, once', async () => {
    await render(<Mine does={(own) => own.playSound('coin')} />);
    expect(await press('Mine')).toEqual({ sounds: [0.5], haptics: [0.5] });
  });

  it('adds nothing to a haptic of its own, whichever way it asked for it', async () => {
    await render(<Mine does={(own) => own.playHaptic('medium')} />);
    expect(await press('Mine')).toEqual({ sounds: [0.3], haptics: [0.5] });
    await screen.rerender(
      <Mine
        does={(own) => {
          own.playSound('coin');
          own.playHaptic('medium');
        }}
      />
    );
    expect(await press('Mine')).toEqual({ sounds: [0.5], haptics: [0.5] });
    await screen.rerender(<Mine does={(own) => own.giveFeedback('on')} />);
    expect((await press('Mine')).haptics).toHaveLength(1);
    await screen.rerender(<Mine does={(own) => own.giveFeedback('success')} />);
    expect((await press('Mine')).haptics).toHaveLength(1);
  });

  it('is not felt where haptics are off: in a scope, in the app, or for the button', async () => {
    const sounds = (own: ReturnType<typeof useFeedback>) => own.playSound('coin');
    await render(
      <FeedbackScope haptics={false}>
        <Mine does={sounds} />
      </FeedbackScope>
    );
    expect((await press('Mine')).haptics).toEqual([]);
    app({ haptics: false });
    await screen.rerender(<Mine does={sounds} />);
    expect((await press('Mine')).haptics).toEqual([]);
    app({ haptics: undefined });
    await screen.rerender(
      <Button feedback={false} onPress={() => giveSound('coin')}>
        Mine
      </Button>
    );
    expect((await press('Mine')).haptics).toEqual([]);
  });
});

it('turns off the haptics of one component, and leaves its sounds and the others', async () => {
  await render(
    <>
      {scoped({ haptics: false })}
      <Button onPress={() => {}}>Other</Button>
    </>
  );
  expect(await press('Go')).toMatchObject({ sounds: [expect.any(Number)], haptics: [] });
  expect((await press('Other')).haptics).toEqual([0.5]);
});

it('takes the place of the app’s strength and volume, stronger as well as weaker', async () => {
  const { rerender } = await render(go);
  const { sounds } = await press('Go');
  await rerender(scoped({ strength: 0.9, volume: 1 }));
  const own = await press('Go');
  expect(own.haptics).toEqual([0.9]);
  expect(own.sounds[0]).toBeCloseTo(sounds[0] * 2);
  await rerender(scoped({ strength: 0, volume: 0 }));
  expect(await press('Go')).toEqual({ sounds: [], haptics: [] });
});

it.each([
  { sound: false, haptics: false },
  { volume: 0, strength: 0 },
])('never turns on what the app has off: %p', async (off) => {
  app(off);
  await render(scoped({ sound: true, haptics: true, volume: 1, strength: 1 }));
  expect(await press('Go')).toEqual({ sounds: [], haptics: [] });
});

it('keeps what the scope round it says, but for what it names', async () => {
  await render(
    <FeedbackScope sound={false} strength={0.2}>
      {scoped({ strength: 0.8, sound: undefined })}
    </FeedbackScope>
  );
  expect(await press('Go')).toEqual({ sounds: [], haptics: [0.8] });
});

it('reaches what a component gives by itself, and a dialog opened inside', async () => {
  await render(
    <FeedbackScope sound={false} haptics={false}>
      <Stepper defaultValue={1} aria-label="Guests" />
      <SegmentedControl
        items={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
        defaultValue="a"
      />
      <Dialog title="Leave?" trigger={<Button>Open</Button>}>
        {go}
      </Dialog>
    </FeedbackScope>
  );
  await fireEvent.press(screen.getByRole('button', { name: /increase/i }));
  await fireEvent.press(screen.getByText('B'));
  await fireEvent.press(screen.getByRole('button', { name: 'Open' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Go' }));
  expect(given()).toEqual({ sounds: [], haptics: [] });
});

it('hands a component of your own functions that stay the same as the scope changes', async () => {
  const tree = (strength: number) => (
    <FeedbackScope strength={strength}>
      <Own />
    </FeedbackScope>
  );
  const { rerender } = await render(tree(0.3));
  expect((await press('Own')).haptics).toEqual([0.3]);
  await rerender(tree(0.7));
  expect((await press('Own')).haptics).toEqual([0.7]);
  expect(seen.size).toBe(1);
});
