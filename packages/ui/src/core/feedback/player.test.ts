import type { FeedbackOptions, HapticName } from './feedback.types';
import { HAPTICS_HINT } from './haptics.constants';
import { ANDROID_PULSES } from './pulse.constants';

const NAMES: HapticName[] = ['selection', 'light', 'medium', 'success', 'error'];
const expo = {
  selectionAsync: jest.fn(async () => {}),
  impactAsync: jest.fn(async (_style: string) => {}),
  notificationAsync: jest.fn(async (_type: string) => {}),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success', Error: 'error' },
};
const missing = () => {
  throw new Error("Cannot find module 'expo-haptics'");
};

const vibrate = jest.fn();
const check = jest.fn(async (_permission: string) => true);
const log = jest.spyOn(console, 'log').mockImplementation(() => {});
const settle = () => new Promise<void>((resolve) => setTimeout(() => resolve(), 0));

/** The feedback layer as an app loads it: with or without the package, on one phone or the other. */
const load = ({ installed, android = false }: { installed: boolean; android?: boolean }) => {
  jest.resetModules();
  jest.doMock('react-native', () => ({
    PermissionsAndroid: { check },
    Vibration: { vibrate },
    Platform: { OS: android ? 'android' : 'ios', select: () => undefined },
  }));
  jest.doMock('expo-haptics', installed ? () => expo : missing, { virtual: true });
  jest.doMock('./pulse', () => jest.requireActual(android ? './pulse.android' : './pulse'));
  return require('./feedback') as typeof import('./feedback');
};

/** Every name through the public call, a second apart. */
const playAll = async (options: FeedbackOptions, app: Parameters<typeof load>[0]) => {
  const { playHaptic, setFeedback } = load(app);
  setFeedback(options);
  let now = 1_000_000;
  const clock = jest.spyOn(Date, 'now').mockImplementation(() => {
    now += 1000;
    return now;
  });
  for (const name of NAMES) playHaptic(name);
  clock.mockRestore();
  await settle();
};

const expectExpoStill = () => {
  expect(expo.selectionAsync).not.toHaveBeenCalled();
  expect(expo.impactAsync).not.toHaveBeenCalled();
  expect(expo.notificationAsync).not.toHaveBeenCalled();
};

beforeEach(() => {
  jest.clearAllMocks();
  check.mockResolvedValue(true);
});
afterAll(() => jest.restoreAllMocks());

describe('with expo-haptics in the app', () => {
  it.each([false, true])('does each haptic through it (Android: %s)', async (android) => {
    await playAll({}, { installed: true, android });
    expect(expo.selectionAsync).toHaveBeenCalledTimes(1);
    expect(expo.impactAsync.mock.calls).toEqual([['light'], ['medium']]);
    expect(expo.notificationAsync.mock.calls).toEqual([['success'], ['error']]);
    expect(vibrate).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
  });

  it('lets a press go on when it fails', async () => {
    expo.selectionAsync.mockRejectedValueOnce(new Error('Not built into the app'));
    expo.impactAsync.mockImplementationOnce(missing);
    await expect(playAll({}, { installed: true })).resolves.toBeUndefined();
    expect(expo.notificationAsync).toHaveBeenCalledTimes(2);
  });

  it('gives way to the app’s own player', async () => {
    const own = jest.fn();
    await playAll({ playHaptic: own }, { installed: true });
    expect(own.mock.calls.flat()).toEqual(NAMES);
    expectExpoStill();
  });

  it('is off with haptics: false', async () => {
    await playAll({ haptics: false }, { installed: true });
    expectExpoStill();
  });
});

describe('without expo-haptics', () => {
  it('gives short pulses on Android, and asks once whether it may', async () => {
    await playAll({}, { installed: false, android: true });
    expect(vibrate.mock.calls).toEqual(NAMES.map((name) => [ANDROID_PULSES[name]]));
    expect(check.mock.calls).toEqual([['android.permission.VIBRATE']]);
  });

  it.each([
    ['is missing', () => check.mockResolvedValue(false)],
    ['cannot be read', () => check.mockRejectedValue(new Error('No module'))],
  ])('never vibrates on Android when the permission %s', async (_, arrange) => {
    arrange();
    await playAll({}, { installed: false, android: true });
    expect(vibrate).not.toHaveBeenCalled();
  });

  it('stays still on iOS, and says once how to turn haptics on', async () => {
    await playAll({}, { installed: false });
    expect(vibrate).not.toHaveBeenCalled();
    expect(log.mock.calls).toEqual([[HAPTICS_HINT]]);
  });

  it.each([{ haptics: false }, { playHaptic: () => {} }])('does and says nothing of its own with %p', async (options) => {
    await playAll(options, { installed: false, android: true });
    expect(vibrate).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
  });

  it('says nothing in a production build', async () => {
    const env = globalThis as unknown as { __DEV__: boolean };
    env.__DEV__ = false;
    await playAll({}, { installed: false });
    env.__DEV__ = true;
    expect(log).not.toHaveBeenCalled();
  });
});
