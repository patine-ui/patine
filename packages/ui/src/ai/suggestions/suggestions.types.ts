import type { StyleProp, ViewStyle } from 'react-native';

import type { ThemableProps } from '@/core/core.types';

export interface SuggestionChipsProps extends ThemableProps {
  /** The replies or prompts, shown in order. Each is its own label and the value `onPress` gets */
  suggestions: readonly string[];
  /** Called with the suggestion the user picks, e.g. to send it */
  onPress: (suggestion: string) => void;
  /** Blocks every chip, e.g. while an assistant replies */
  disabled?: boolean;
  /** Names the group for screen readers. Default: 'Suggestions' */
  'aria-label'?: string;
  style?: StyleProp<ViewStyle>;
}
