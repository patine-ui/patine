import type { NoInferValue, SlotStyles } from '@/core/core.types';
import type { SelectOption } from '@/inputs/select/select.types';
import type { TextFieldBaseProps, TextFieldSlot } from '@/inputs/textfield/textfield.types';

export type ComboboxSlot = TextFieldSlot | 'list' | 'option' | 'optionLabel' | 'empty';

/** TextField's label, message, `clearable`, icons and states work as there; other `TextInput` props pass through. */
export interface ComboboxProps<T>
  extends Omit<TextFieldBaseProps, 'value' | 'defaultValue' | 'onValueChange' | 'dir' | 'maxLength' | 'showCount' | 'styles'> {
  /** What to choose from. Every match is drawn, so for hundreds use a Select with `searchable` */
  options: ReadonlyArray<SelectOption<T>>;
  /** The chosen option's value, or null for none, when you control it */
  value?: T | null;
  /** The value at first, when it keeps its own state. Default: null */
  defaultValue?: T | null;
  /** Called with the value and its option when the user picks one, or with null when they empty the text; never when `value` changes from your code */
  onValueChange?: (value: NoInferValue<T> | null, option: SelectOption<T> | null) => void;
  /** Called with the text as the user types, to load `options` for it */
  onInputChange?: (text: string) => void;
  /** Which options the text keeps. Default: every word is in the label, description or keywords, ignoring case and accents. For options a server filtered, `() => true` */
  filterOption?: (option: SelectOption<T>, query: string) => boolean;
  /** Tells two values apart when they are objects. Default: `Object.is` */
  isEqual?: (a: T, b: T) => boolean;
  /** Shown when nothing matches. Default: 'No results' */
  emptyText?: string;
  styles?: SlotStyles<ComboboxSlot>;
}

export interface ComboboxListProps<T> {
  id: string;
  label?: string;
  options: ReadonlyArray<SelectOption<T>>;
  /** The row the arrow keys are on, or -1 */
  active: number;
  isSelected: (option: SelectOption<T>) => boolean;
  onPick: (option: SelectOption<T>) => void;
  emptyText: string;
  slots?: SlotStyles<ComboboxSlot>;
}
