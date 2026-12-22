import { Children, cloneElement, isValidElement, type ReactElement } from 'react';

import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { groupStyles, styles } from './button.styles';
import type { ButtonProps } from './button.types';
import { FILLED_VARIANTS } from './toggle.constants';
import type { ButtonGroupProps } from './toggle.types';
import { getJoinedStyle } from './toggle.utils';

/**
 * Buttons joined into one bar: only the outer corners round, and touching borders overlap into one line.
 */
export const ButtonGroup = ({
  children,
  variant,
  size,
  orientation = 'horizontal',
  theme: themeProp,
  style,
  ...rest
}: ButtonGroupProps) => {
  const theme = useTheme(themeProp);
  const vertical = orientation === 'vertical';
  const buttons = Children.toArray(children).filter(isValidElement) as ReactElement<ButtonProps>[];
  return (
    <ThemeScope theme={themeProp}>
      <View role="group" aria-orientation={orientation} style={[vertical ? styles.groupColumn : styles.groupRow, style]} {...rest}>
        {buttons.map((button, i) => {
          const own = button.props.variant ?? variant ?? 'default';
          // Filled buttons have no edge to share, so a light line marks where one ends.
          const divider = i > 0 && FILLED_VARIANTS.includes(own);
          return cloneElement(button, {
            variant: own,
            size: button.props.size ?? size,
            theme: button.props.theme ?? themeProp,
            style: [
              getJoinedStyle(i, buttons.length, vertical),
              divider && (vertical ? groupStyles(theme).dividerTop : groupStyles(theme).dividerStart),
              button.props.style,
            ],
          });
        })}
      </View>
    </ThemeScope>
  );
};
