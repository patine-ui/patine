/**
 * A row shows a chevron when asked to, or by default when it navigates. A destructive row is an action, not a way to another
 * screen, so it has none, as in iOS Settings.
 */
export const showsChevron = (pressable: boolean, showChevron: boolean | undefined, destructive = false) =>
  showChevron ?? (pressable && !destructive);
