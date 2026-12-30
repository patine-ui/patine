import { type Ref, useLayoutEffect, useRef } from 'react';

import { focusFromPage } from '@/core/a11y/hooks/useFocusVisible';
import { IS_WEB } from '@/core/core.constants';
import { useFormReset } from '@/core/hooks/useFormReset';
import { styles } from './primitives.styles';
import type { FormValueProps } from './primitives.types';

/** The few DOM members this needs; the library is typed without the DOM. */
interface Box {
  offsetLeft: number;
  offsetTop: number;
  offsetWidth: number;
  offsetHeight: number;
  focus: () => void;
  matches: (selector: string) => boolean;
  querySelector: (selector: string) => Box | null;
}
interface FormInput {
  style: Record<'left' | 'top' | 'width' | 'height', string>;
  defaultChecked: boolean;
  previousElementSibling: Box | null;
  blur: () => void;
}

/** What Tab stops at. */
const STOP = ['input', 'textarea', 'button', '[tabindex="0"]'].map((tag) => `${tag}:not([tabindex="-1"]):not(:disabled)`).join();

const nothing = () => undefined;

const Inputs = ({ name, value: given, checked, required, disabled, onReset }: FormValueProps & { name: string }) => {
  const ref = useRef<unknown>(null);
  useFormReset(ref, onReset);
  // A reset puts a browser's checkbox back to this one: the state as it is, until the control's own changes.
  useLayoutEffect(() => {
    if (checked !== undefined) (ref.current as FormInput).defaultChecked = checked;
  }, [checked]);
  const value = typeof given === 'function' ? given() : given;
  const node = () => ref.current as FormInput | null;
  const [main, ...more] = typeof value === 'object' && value !== null ? value : [value ?? ''];
  const ticks = checked !== undefined;
  // A browser doesn't check a hidden input, so a required one is only out of sight.
  const seen = ticks || required;

  return (
    <>
      <input
        ref={ref as Ref<never>}
        type={ticks ? 'checkbox' : required ? 'text' : 'hidden'}
        // Nothing chosen from a list sends nothing, as a list of a browser's own.
        name={main === undefined ? undefined : name}
        value={main ?? ''}
        disabled={disabled}
        {...(seen
          ? {
              checked,
              required,
              onChange: nothing,
              autoComplete: 'off',
              'aria-hidden': true,
              tabIndex: -1,
              style: styles.formInput,
              // The browser says what's missing beside this input, so it goes where the control is, and hands it the focus.
              onInvalid: () => {
                const input = node();
                const at = input?.previousElementSibling;
                if (!input || !at) return;
                input.style.left = `${at.offsetLeft}px`;
                input.style.top = `${at.offsetTop}px`;
                input.style.width = `${at.offsetWidth}px`;
                input.style.height = `${at.offsetHeight}px`;
              },
              onFocus: () => {
                const input = node();
                const at = input?.previousElementSibling;
                // A control with nothing to focus, such as an empty signature, still doesn't leave the focus out of sight.
                input?.blur();
                focusFromPage(at?.matches(STOP) ? at : at?.querySelector(STOP));
              },
            }
          : null)}
      />
      {more.map((one) => (
        <input key={one} type="hidden" name={name} value={one} disabled={disabled} />
      ))}
    </>
  );
};

/**
 * What a form on a web page gets from a control drawn with views: the browser's own inputs, out of sight, of the Tab order and of
 * screen readers, which have the drawn control. So the form submits it, checks that a required one is filled in, and resets it.
 * Put it right after the control. Draws nothing without a `name`, nor on iOS and Android.
 */
export const FormValue = ({ name, ...rest }: FormValueProps) => (IS_WEB && name ? <Inputs name={name} {...rest} /> : null);
