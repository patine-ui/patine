import { toLatinDigits } from '@/core/utils/digits.utils';

interface LabeledItem {
  label: string;
  disabled?: boolean;
}

/** As it is typed: small letters, and Latin digits whichever the wheel shows or the keyboard has. */
const typedForm = (text: string) => toLatinDigits(text).toLowerCase();

export const matchLabel = (items: ReadonlyArray<LabeledItem>, query: string, numeric: boolean) => {
  const typed = typedForm(query);
  const enabled = items.flatMap((it, i) => (it.disabled ? [] : [i]));
  // "5" should find "05" on padded numeric wheels
  const exact = numeric ? enabled.find((i) => Number(toLatinDigits(items[i]?.label ?? '')) === Number(typed)) : undefined;
  return exact ?? enabled.find((i) => typedForm(items[i]?.label ?? '').startsWith(typed)) ?? -1;
};

export const canExtend = (items: ReadonlyArray<LabeledItem>, query: string) => {
  return items.some((it) => !it.disabled && it.label.length > query.length && typedForm(it.label).startsWith(typedForm(query)));
};
