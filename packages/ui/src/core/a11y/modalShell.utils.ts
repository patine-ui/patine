/** The little of a DOM element this reads. */
export interface ShellElement {
  parentElement: ShellElement | null;
  closest(selector: string): ShellElement | null;
  hasAttribute(name: string): boolean;
  removeAttribute(name: string): void;
}

// Method syntax on purpose: the DOM's MutationObserver, where present, fits it.
interface ShellObserver {
  observe(target: object, options: { attributes: boolean; attributeFilter: string[] }): void;
  disconnect(): void;
}

const SHELL = ['role', 'aria-modal'];

/**
 * React Native Web calls the box around every Modal a dialog, with no name and no way to give it one. What is inside is the
 * dialog, the menu or the list, and has its name, so a screen reader would hear two, the first of them nameless. This takes the
 * role off the box, again each time the modal comes back to the top. Returns the way to stop.
 */
export const quietShell = (content: ShellElement) => {
  const shell = content.parentElement?.closest('[aria-modal]');
  const Observer: (new (then: () => void) => ShellObserver) | undefined = Reflect.get(globalThis, 'MutationObserver');
  if (!shell || !Observer) return () => undefined;
  const strip = () => {
    for (const name of SHELL) if (shell.hasAttribute(name)) shell.removeAttribute(name);
  };
  strip();
  const observer = new Observer(strip);
  observer.observe(shell, { attributes: true, attributeFilter: SHELL });
  return () => observer.disconnect();
};
