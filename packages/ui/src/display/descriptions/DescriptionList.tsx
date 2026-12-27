import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { styles, themed } from './descriptions.styles';
import type { DescriptionListProps } from './descriptions.types';

/**
 * Terms and their details, for read-only facts: an order summary, a profile, a device's About page. Each row is the
 * term beside or above its value, and a screen reader reads them together.
 */
export const DescriptionList = ({
  items,
  orientation = 'horizontal',
  dividers = true,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: DescriptionListProps) => {
  const theme = useTheme(themeProp);
  const horizontal = orientation === 'horizontal';
  const sheet = themed(theme);
  return (
    <ThemeScope theme={themeProp}>
      <View role="list" style={style} {...rest}>
        {items.map(({ term, details }, i) => (
          <View
            key={term}
            role="listitem"
            accessible
            aria-label={typeof details === 'string' || typeof details === 'number' ? `${term}, ${details}` : undefined}
            style={[
              styles.row,
              sheet.row,
              horizontal ? [styles.side, sheet.side] : styles.stacked,
              dividers && i > 0 && sheet.divider,
              slots?.row,
            ]}
          >
            <Text role="term" size="sm" weight="medium" color="textSecondary" style={[horizontal && sheet.term, slots?.term]}>
              {term}
            </Text>
            <View role="definition" style={horizontal && [styles.details, styles.start]}>
              {typeof details === 'string' || typeof details === 'number' ? (
                <Text color="text" style={slots?.details}>
                  {details}
                </Text>
              ) : (
                details
              )}
            </View>
          </View>
        ))}
      </View>
    </ThemeScope>
  );
};
