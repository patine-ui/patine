import type { SelectOption } from '@/inputs/select/select.types';

/** The options the text keeps: all of them until something is typed. */
export const matchOptions = <T>(
  options: ReadonlyArray<SelectOption<T>>,
  query: string | null,
  filter: (option: SelectOption<T>, query: string) => boolean
) => (query?.trim() ? options.filter((option) => filter(option, query)) : options);

/** The row an arrow key moves to: the next enabled one that way, wrapping around; from none (-1), the first or the last. */
export const stepRow = (rows: ReadonlyArray<{ disabled?: boolean }>, active: number, step: 1 | -1) => {
  const from = active < 0 && step === -1 ? rows.length : active;
  for (let i = 1; i <= rows.length; i++) {
    const at = (((from + step * i) % rows.length) + rows.length) % rows.length;
    if (!rows[at]?.disabled) return at;
  }
  return -1;
};
