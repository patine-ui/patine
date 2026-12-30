import type { TextInputProps } from 'react-native';

import { IS_WEB } from '@/core/core.constants';

/** What a form gets from a control: one text, one for each choice, or none. */
export type FormEntry = string | readonly string[] | null;

/** A control's value as a form sends it: text as it is, a number in plain digits, and an object as JSON. */
export const formText = (value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
};

/** The time of day a browser's own time input sends: `HH:mm`, or `HH:mm:ss` with `seconds`. */
export const formTime = (date: Date, seconds = false) =>
  [date.getHours(), date.getMinutes(), ...(seconds ? [date.getSeconds()] : [])].map((part) => String(part).padStart(2, '0')).join(':');

/** Two ends of one value, as ISO 8601 writes an interval: `start/end`. */
export const formRange = (start: string, end: string) => `${start}/${end}`;

/** The few DOM members submitting needs; the library is typed without the DOM. */
interface FormElement {
  type: string;
  click: () => void;
  getAttribute: (name: string) => string | null;
}
interface Form {
  elements: Iterable<FormElement>;
  requestSubmit: () => void;
}
type SubmitEvent = Parameters<NonNullable<TextInputProps['onSubmitEditing']>>[0];

/** The inputs a person types in. With two of them and no submit button, a browser doesn't send the form on Enter. */
const TYPED = 'text search tel url email password number date month week time datetime-local'.split(' ');

/** Sends a form as a browser does on Enter: by its first submit button, or with none of those, when it has a single field to type in. */
const submitForm = (form: Form) => {
  const all = [...form.elements];
  const button = all.find((one) => one.type === 'submit' || one.type === 'image');
  if (button) button.click();
  // A stand-in behind a required control isn't one a person types in.
  else if (all.filter((one) => TYPED.includes(one.type) && !one.getAttribute('aria-hidden')).length < 2) form.requestSubmit();
};

/**
 * Enter in a field with a handler: runs it, and then on the web, in a field with a `name`, sends the form around it once what the
 * handler changed is drawn. Not from a field whose Enter goes to the next, nor when the handler calls `preventDefault()`.
 */
export const submitOnEnter = (
  e: SubmitEvent,
  handler: TextInputProps['onSubmitEditing'],
  name: string | undefined,
  returnKeyType: TextInputProps['returnKeyType']
) => {
  const form = IS_WEB && name && returnKeyType !== 'next' ? (e.target as unknown as { form?: Form | null }).form : null;
  let stopped = !form;
  // React Native Web has prevented this event already, so a handler's own call is heard here.
  if (form) {
    const preventDefault = () => {
      stopped = true;
    };
    Object.assign(e, { preventDefault });
  }
  handler?.(e);
  if (form && !stopped) setTimeout(() => submitForm(form));
};
