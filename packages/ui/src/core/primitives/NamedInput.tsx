import { cloneElement, type ReactElement, type Ref, useCallback, useRef } from 'react';
import { TextInput, type TextInputProps } from 'react-native';

import { useFormReset } from '@/core/hooks/useFormReset';
import { submitOnEnter } from '@/core/utils/form.utils';
import type { InputForm } from './primitives.types';

type Node = React.ComponentRef<typeof TextInput>;
type NamedInputProps = TextInputProps & { ref?: Ref<Node>; form: InputForm };
type Draw = (props: object, ref: Ref<Node>) => ReactElement<{ children: ReactElement<{ name?: string }> }>;

/** React Native Web's TextInput, as the function that draws it. A version without one draws a plain input, which a form doesn't send. */
const draw = (TextInput as unknown as { render?: Draw }).render;

const nothing = () => undefined;

/**
 * The web only: a TextInput a form on the page submits, checks and resets. React Native Web drops an input's `name`, and React takes off
 * one that is set from outside, so it goes on the input as it is drawn: the server's HTML has it, and a password is in no second input.
 */
export const NamedInput = ({ ref, form, onSubmitEditing, ...rest }: NamedInputProps) => {
  const node = useRef<Node | null>(null);
  useFormReset(node, form.onReset);
  const setRef = useCallback(
    (instance: Node | null) => {
      node.current = instance;
      if (typeof ref === 'function') ref(instance);
      else if (ref) ref.current = instance;
    },
    [ref]
  );
  // With a handler React Native Web keeps Enter from the form, which is what a field that goes to the next one wants.
  const onEnter = onSubmitEditing ?? (rest.returnKeyType === 'next' ? nothing : undefined);
  const props = {
    ...rest,
    // React Native Web writes the input's own `required` from this old name alone.
    accessibilityRequired: form.required,
    onSubmitEditing:
      rest.multiline || !onEnter
        ? onSubmitEditing
        : (e: Parameters<typeof onEnter>[0]) => submitOnEnter(e, onEnter, form.name, rest.returnKeyType),
  };
  if (!draw) return <TextInput {...props} ref={setRef} />;
  const drawn = draw(props, setRef);
  // One that is disabled is only read-only to a browser, which would send it.
  const named = { name: form.disabled ? undefined : form.name };
  // With a direction set, the input comes inside React Native Web's own provider of it.
  if (typeof drawn.type === 'string') return cloneElement(drawn as ReactElement<{ name?: string }>, named);
  return cloneElement(drawn, undefined, cloneElement(drawn.props.children, named));
};
