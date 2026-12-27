import { quietShell, type ShellElement } from './modalShell.utils';

const element = (parentElement: ShellElement | null, attributes: string[] = []) => {
  const own = new Set(attributes);
  const self: ShellElement & { own: Set<string> } = {
    own,
    parentElement,
    closest: (selector) => (own.has(selector.slice(1, -1)) ? self : (parentElement?.closest(selector) ?? null)),
    hasAttribute: (name) => own.has(name),
    removeAttribute: (name) => void own.delete(name),
  };
  return self;
};

describe('quietShell', () => {
  let changed = () => {};
  const disconnect = jest.fn();
  class Observer {
    constructor(then: () => void) {
      changed = then;
    }
    observe = jest.fn();
    disconnect = disconnect;
  }
  beforeEach(() => Object.assign(globalThis, { MutationObserver: Observer }));
  afterEach(() => Object.assign(globalThis, { MutationObserver: undefined }));

  it('takes the nameless dialog off the box around the content, and again when it comes back', () => {
    const shell = element(null, ['role', 'aria-modal', 'id']);
    const stop = quietShell(element(element(shell)));
    expect([...shell.own]).toEqual(['id']);
    shell.own.add('role');
    changed();
    expect([...shell.own]).toEqual(['id']);
    stop();
    expect(disconnect).toHaveBeenCalled();
  });

  it('leaves the content of the modal its own role', () => {
    const content = element(element(null), ['role', 'aria-modal']);
    quietShell(content);
    expect(content.own.has('role')).toBe(true);
  });
});
