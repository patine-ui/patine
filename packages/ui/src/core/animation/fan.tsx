import type { FanItemProps, FanViewProps } from './fan.types';
import { FeelView } from './feel';
import { useFanItem } from './hooks/useFan';

/** Holds the items `useFan` turns about one pivot. Not moving yet: they stand in the order they are given. */
export const FanView = ({ children }: FanViewProps) => <FeelView>{children}</FeelView>;

/** One item of a `FanView`. */
export const FanItem = ({ fan, index, children }: FanItemProps) => <FeelView style={useFanItem(fan, index)}>{children}</FeelView>;
