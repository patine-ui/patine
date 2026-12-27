import type { ViewStyle } from 'react-native';

/** The array with the item at `from` moved to `to`. */
export const moveItem = <T>(items: readonly T[], from: number, to: number): T[] => {
  const next = items.slice();
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

/** Fills `{position}` and `{count}`. */
export const formatPosition = (template: string, position: number, count: number) =>
  template.replace('{position}', String(position)).replace('{count}', String(count));

const points = (...sizes: unknown[]) => (sizes.find((size) => typeof size === 'number') as number | undefined) ?? 0;

/** The room above the first row and between two, from the style of what holds them. Percentages count as none. */
export const roomOf = (content: Readonly<ViewStyle> | null | undefined) => ({
  start: points(content?.paddingTop, content?.paddingVertical, content?.padding),
  gap: points(content?.rowGap, content?.gap),
});
