import { Button } from '@/actions/button/Button';
import { themed } from '@/ai/chat/chat.styles';
import { cs } from '@/core/core.styles';
import { Scroll } from '@/core/primitives/Scroll';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { chipStyles, styles } from './suggestions.styles';
import type { SuggestionChipsProps } from './suggestions.types';

/** Quick replies in a row that scrolls sideways: prompts to start a chat from, or answers to the last question. */
export const SuggestionChips = ({
  suggestions,
  onPress,
  disabled,
  'aria-label': accessibilityLabelProp,
  theme: themeProp,
  style,
}: SuggestionChipsProps) => {
  const words = useLabels();
  const accessibilityLabel = accessibilityLabelProp ?? words.suggestions;
  const theme = useTheme(themeProp);
  const sheet = themed(theme);
  return (
    <ThemeScope theme={themeProp}>
      <Scroll
        horizontal
        showsHorizontalScrollIndicator={false}
        role="group"
        aria-label={accessibilityLabel}
        style={[styles.row, cs.riseRow, style]}
        contentContainerStyle={[sheet.chips, cs.riseRoom]}
      >
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion}
            variant="outline"
            size="sm"
            disabled={disabled}
            onPress={() => onPress(suggestion)}
            style={chipStyles(theme).chip}
          >
            {suggestion}
          </Button>
        ))}
      </Scroll>
    </ThemeScope>
  );
};
