import type React from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps } from '@/core/core.types';

export interface DescriptionItem {
  /** The name: 'Order number' */
  term: string;
  /** Its value: '#1042', or any node, such as a Badge */
  details: React.ReactNode;
}

export type DescriptionListSlot = 'row' | 'term' | 'details';

export interface DescriptionListProps extends Omit<ViewProps, 'children'>, ThemableProps {
  items: ReadonlyArray<DescriptionItem>;
  /** 'horizontal': the term beside its details. 'vertical': the term above. Default: 'horizontal' */
  orientation?: 'horizontal' | 'vertical';
  /** Hairlines between rows. Default: true */
  dividers?: boolean;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Per-part style overrides */
  styles?: SlotStyles<DescriptionListSlot>;
}
