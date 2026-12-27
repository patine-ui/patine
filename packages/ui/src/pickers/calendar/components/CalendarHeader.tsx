import { StyleSheet } from 'react-native';

import { ChevronMark } from '@/core/components/ChevronMark';
import { IS_WEB } from '@/core/core.constants';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useLabels } from '@/core/theme/ThemeProvider';
import { Chevron } from '@/overlays/sheet/components/Chevron';
import { ARROW_DIRECTION, ARROW_DIRECTIONS, CALENDAR_VIEW } from '@/pickers/calendar/calendar.constants';
import { styles, themed } from '@/pickers/calendar/calendar.styles';
import type { CalendarHeaderProps } from '@/pickers/calendar/calendar.types';

export const CalendarHeader = ({
  label,
  spokenLabel,
  view,
  enableQuickJump,
  isArrowDisabled,
  onTitlePress,
  onArrowPress,
  renderArrow,
  theme,
  slots,
}: CalendarHeaderProps) => {
  const words = useLabels();
  // The web says the new month when an arrow or a key turns to it.
  const live = IS_WEB ? 'polite' : undefined;
  return (
    <View style={[styles.header, themed(theme).header, slots?.header]}>
      {enableQuickJump ? (
        <Touchable
          theme={theme}
          pressFeel
          onPress={onTitlePress}
          style={[styles.titleButton, themed(theme).title]}
          role="button"
          aria-label={spokenLabel}
        >
          <Text theme={theme} weight="semibold" style={slots?.headerTitle} aria-live={live}>
            {label}
          </Text>
          <Chevron open={view !== CALENDAR_VIEW.days} theme={theme} />
        </Touchable>
      ) : (
        <View style={styles.titleButton} role="heading" aria-label={spokenLabel}>
          <Text theme={theme} weight="semibold" style={slots?.headerTitle} aria-live={live}>
            {label}
          </Text>
        </View>
      )}
      <View style={styles.arrows}>
        {ARROW_DIRECTIONS.map((direction) => {
          const disabled = isArrowDisabled(direction);
          return (
            <Touchable
              key={direction}
              theme={theme}
              pressFeel
              disabled={disabled}
              onPress={() => onArrowPress(direction)}
              style={[styles.arrow, themed(theme).round, slots?.arrow]}
              role="button"
              aria-label={direction === 'prev' ? words.calendar.previous : words.calendar.next}
            >
              {renderArrow ? (
                renderArrow(direction, disabled)
              ) : (
                // The `arrowText` slot's color tints the drawn chevron.
                <ChevronMark
                  direction={direction === ARROW_DIRECTION.prev ? 'back' : 'forward'}
                  color={String(StyleSheet.flatten(slots?.arrowText)?.color ?? theme.colors.textSecondary)}
                />
              )}
            </Touchable>
          );
        })}
      </View>
    </View>
  );
};
