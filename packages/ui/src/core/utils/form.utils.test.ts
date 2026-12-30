import { formRange, formText, formTime, submitOnEnter } from './form.utils';

jest.mock('@/core/core.constants', () => ({
  ...jest.requireActual('@/core/core.constants'),
  IS_WEB: true,
}));

describe('formText', () => {
  it('writes a value plainly', () => {
    expect(['a', 0, 1200.5, true, null, undefined].map(formText)).toEqual(['a', '0', '1200.5', 'true', null, null]);
    expect(formText({ id: 1 })).toBe('{"id":1}');
  });
});

describe('formTime', () => {
  const at = new Date(2026, 0, 5, 9, 5, 7);
  it('pads the hours and minutes, and has seconds when asked', () => {
    expect(formTime(at)).toBe('09:05');
    expect(formTime(at, true)).toBe('09:05:07');
    expect(formRange(formTime(at), '17:00')).toBe('09:05/17:00');
  });
});

describe('submitOnEnter', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const input = (type: string, hidden = false) => ({
    type,
    click: jest.fn(),
    getAttribute: () => (hidden ? 'true' : null),
  });
  /** Enter in a form with these elements: whether it was sent by itself. */
  const enter = (elements: ReturnType<typeof input>[], options: { name?: string; next?: boolean; handler?: (e: never) => void } = {}) => {
    const { name = 'it', next, handler } = options;
    const form = { elements, requestSubmit: jest.fn() };
    submitOnEnter({ target: { form } } as never, handler as never, name || undefined, next ? 'next' : undefined);
    expect(form.requestSubmit).not.toHaveBeenCalled();
    jest.runAllTimers();
    return form.requestSubmit.mock.calls.length;
  };

  it('presses the first submit button, after the handler', () => {
    const [other, first, second] = [input('button'), input('submit'), input('submit')];
    const handler = jest.fn(() => expect(first.click).not.toHaveBeenCalled());
    expect(enter([input('text'), other, first, second], { handler })).toBe(0);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(first.click).toHaveBeenCalledTimes(1);
    expect(other.click).not.toHaveBeenCalled();
    expect(second.click).not.toHaveBeenCalled();
  });

  it('sends a form of one field and no submit button, as a browser does', () => {
    expect(enter([input('search')])).toBe(1);
    expect(enter([input('text'), input('checkbox'), input('hidden'), input('button')])).toBe(1);
    expect(enter([input('text'), input('text', true)])).toBe(1);
  });

  it('leaves one of several fields and no submit button', () => {
    expect(enter([input('text'), input('email')])).toBe(0);
  });

  it('leaves a field that goes to the next one, one without a name, and a handler that says no', () => {
    const handler = jest.fn();
    expect(enter([input('text')], { next: true, handler })).toBe(0);
    expect(enter([input('text')], { name: '', handler })).toBe(0);
    expect(handler).toHaveBeenCalledTimes(2);
    expect(enter([input('text')], { handler: (e: { preventDefault: () => void }) => e.preventDefault() })).toBe(0);
  });

  it('does nothing outside a form', () => {
    expect(() => submitOnEnter({ target: { form: null } } as never, undefined, 'it', undefined)).not.toThrow();
  });
});
