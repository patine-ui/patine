type Player = typeof import('./player.web');

/** A page whose speaker answers, or refuses, when the test says so. */
const setUp = () => {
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
    setSinkId = () =>
      new Promise<void>((resolve, reject) => {
        speaker.answer = resolve;
        speaker.refuse = () => reject(new Error('NotAllowedError'));
      });
    constructor(options?: object) {
      made.push(options);
    }
  }
  const userActivation = { hasBeenActive: false };
  const document = {
    addEventListener: (type: string, then: () => void) => heard.set(type, then),
    removeEventListener: (type: string, then: () => void) => {
      if (heard.get(type) === then) heard.delete(type);
    },
  };
  Object.assign(globalThis, { AudioContext: Mixer, document, requestIdleCallback: (run: () => void) => run() });
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { userActivation } });
  let player = {} as Player;
  jest.isolateModules(() => {
    player = require('./player.web');
  });
  return {
    made,
    started,
    speaker,
    player,
    move: () => heard.get('pointermove')?.(),
    press: () => {
      userActivation.hasBeenActive = true;
      heard.get('pointerdown')?.();
    },
    tap: () => player.defaultPlayers.playSound?.('tap', () => new Float32Array(4), {}),
  };
};

const settled = () => new Promise((resolve) => setTimeout(() => resolve(null), 0));

describe('the browser mixer', () => {
  it('opens for a visitor who moves, without waiting for a speaker, and plays only after a press', async () => {
    const page = setUp();
    page.player.prepare();
    expect(page.made).toEqual([]);
    page.move();
    expect(page.made).toEqual([{ sinkId: { type: 'none' } }]);
    page.speaker.answer();
    page.tap();
    await settled();
    expect(page.started).not.toHaveBeenCalled();
    page.press();
    page.tap();
    await settled();
    expect(page.started).toHaveBeenCalledTimes(1);
    // With its speaker, at once: a slow handler after the press mustn't cost the sound.
    page.tap();
    expect(page.started).toHaveBeenCalledTimes(2);
  });

  it('makes the usual mixer when the page may not choose a speaker', async () => {
    const page = setUp();
    page.player.prepare();
    page.move();
    page.press();
    page.speaker.refuse();
    page.tap();
    await settled();
    expect(page.made).toEqual([{ sinkId: { type: 'none' } }, undefined]);
    expect(page.started).toHaveBeenCalledTimes(1);
  });
});
