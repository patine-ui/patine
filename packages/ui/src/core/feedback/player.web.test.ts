type Player = typeof import('./player.web');

/** A page whose speaker answers, or refuses, when the test says so. */
const setUp = ({ allowed = true } = {}) => {
  const heard = new Map<string, () => void>();
  const started = jest.fn();
  const made: (object | undefined)[] = [];
  const speaker = { answer: () => {}, refuse: () => {} };
  const node = () => ({
    connect: (to: unknown) => to,
    start: started,
    playbackRate: {},
    gain: {},
  });
  class Mixer {
    resume = jest.fn();
    close = jest.fn();
    createBuffer = () => ({ getChannelData: () => new Float32Array(4) });
    createBufferSource = node;
    createGain = node;
    setSinkId() {
      return new Promise<void>((resolve, reject) => {
        speaker.answer = resolve;
        speaker.refuse = () => reject(new Error('NotAllowedError'));
      });
    }
    constructor(options?: object) {
      made.push(options);
    }
  }
  const userActivation = { hasBeenActive: false };
  const document = {
    featurePolicy: { allowsFeature: () => allowed },
    addEventListener: (type: string, then: () => void) => heard.set(type, then),
    removeEventListener: (type: string, then: () => void) => {
      if (heard.get(type) === then) heard.delete(type);
    },
  };
  Object.assign(globalThis, { AudioContext: Mixer, document, requestIdleCallback: (run: () => void) => run() });
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { userActivation } });
  const clock = { now: 0 };
  Object.defineProperty(globalThis, 'performance', { configurable: true, value: { now: () => clock.now } });
  let player = {} as Player;
  jest.isolateModules(() => {
    player = require('./player.web');
  });
  return {
    clock,
    made,
    started,
    speaker,
    player,
    move: () => heard.get('pointermove')?.(),
    press: () => {
      userActivation.hasBeenActive = true;
      heard.get('pointerdown')?.();
    },
    pressAround: () => {
      userActivation.hasBeenActive = true;
    },
    tap: () => player.defaultPlayers.playSound?.('tap', () => new Float32Array(4), {}),
  };
};

const settled = () => new Promise((resolve) => setTimeout(() => resolve(null), 0));

describe('the browser mixer', () => {
  it('has its speaker before anyone comes, so a first tap on a touch screen is heard', async () => {
    const page = setUp();
    page.player.prepare();
    expect(page.made).toEqual([{ sinkId: { type: 'none' } }]);
    page.speaker.answer();
    await settled();
    page.press();
    page.tap();
    expect(page.started).toHaveBeenCalledTimes(1);
  });

  it('plays nothing before the first press', async () => {
    const page = setUp();
    page.player.prepare();
    page.speaker.answer();
    await settled();
    page.move();
    page.tap();
    expect(page.started).not.toHaveBeenCalled();
  });

  it('sounds in a frame once the page around it was pressed, which no event in the frame says', async () => {
    const page = setUp();
    page.player.prepare();
    page.speaker.answer();
    await settled();
    page.pressAround();
    page.tap();
    expect(page.started).toHaveBeenCalledTimes(1);
  });

  it('waits a little for the speaker, and drops a sound that would come late', async () => {
    const page = setUp();
    page.player.prepare();
    page.press();
    page.tap();
    page.clock.now = 50;
    page.speaker.answer();
    await settled();
    expect(page.started).toHaveBeenCalledTimes(1);

    const slow = setUp();
    slow.player.prepare();
    slow.press();
    slow.tap();
    slow.clock.now = 300;
    slow.speaker.answer();
    await settled();
    expect(slow.started).not.toHaveBeenCalled();
  });

  it('waits until the first press is over where opening the mixer stops the page', async () => {
    jest.useFakeTimers();
    const page = setUp({ allowed: false });
    page.player.prepare();
    page.press();
    page.tap();
    expect(page.made).toEqual([]);
    jest.runAllTimers();
    jest.useRealTimers();
    page.speaker.refuse();
    await settled();
    expect(page.made).toEqual([{ sinkId: { type: 'none' } }, undefined]);
    page.tap();
    expect(page.started).toHaveBeenCalledTimes(1);
  });
});
