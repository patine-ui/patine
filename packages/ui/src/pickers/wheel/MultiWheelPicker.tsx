import { Fragment } from 'react';

import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { useTick } from '@/core/animation/hooks/useTick';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { heightOf } from '@/core/utils/style.utils';
import { WheelIndicator } from './components/WheelIndicator';
import { WheelPicker } from './WheelPicker';
import { DEFAULT_ITEM_HEIGHT, DEFAULT_VISIBLE_ITEMS, WHEEL_VARIANT } from './wheel.constants';
import { styles, themed } from './wheel.styles';
import type { ClockColumn, MultiWheelPickerProps } from './wheel.types';
import { getColumnBox, getFlex, getLtrRun, resolveSeparator, toOddCount } from './wheel.utils';

/** Several wheels sharing one selection band (time, date, units...). */
export const MultiWheelPicker = ({
  columns,
  separator,
  itemHeight = DEFAULT_ITEM_HEIGHT,
  visibleItems = DEFAULT_VISIBLE_ITEMS,
  variant = WHEEL_VARIANT.threeD,
  style,
  styles: slots,
  theme: themeProp,
  testID,
}: MultiWheelPickerProps) => {
  const theme = useTheme(themeProp);
  const band = useTick(theme.motion.springs.snap);
  const rtl = useDirection() === 'rtl';
  const visible = toOddCount(visibleItems);
  const [from, to] = rtl ? getLtrRun(columns as readonly ClockColumn[]) : [0, 0];
  const cells = columns.map(({ key, flex, width, suffix, styles: columnSlots, ...column }, i) => {
    const sep = resolveSeparator(separator, i);
    return (
      <Fragment key={key}>
        {sep !== null && (
          <View style={styles.separator} pointerEvents="none">
            {typeof sep === 'string' ? (
              <Text theme={theme} size="lg" weight="semibold" style={slots?.separator}>
                {sep}
              </Text>
            ) : (
              sep
            )}
          </View>
        )}
        <WheelPicker
          {...column}
          onValueChanging={(value, index) => {
            band.tick();
            column.onValueChanging?.(value, index);
          }}
          theme={themeProp}
          itemHeight={itemHeight}
          visibleItems={visible}
          variant={variant}
          showIndicator={false}
          style={[getColumnBox(width, flex), column.style]}
          styles={{
            item: slots?.item,
            itemText: slots?.itemText,
            selectedItemText: slots?.selectedItemText,
            disabledItemText: slots?.disabledItemText,
            ...columnSlots,
          }}
        />
        {suffix ? (
          <View style={styles.separator} pointerEvents="none">
            <Text theme={theme} color="textSecondary" style={slots?.separator}>
              {suffix}
            </Text>
          </View>
        ) : null}
      </Fragment>
    );
  });
  return (
    <ThemeScope theme={themeProp}>
      <View style={[heightOf(itemHeight * visible), style, slots?.container]} {...ARROW_FOCUS} testID={testID}>
        <WheelIndicator itemHeight={itemHeight} theme={theme} style={slots?.indicator} tickStyle={band.style} />
        <View style={[styles.columns, !!columns[columns.length - 1]?.suffix && themed(theme).lastUnit]}>
          {cells.slice(0, from)}
          {from < to ? (
            <View style={[styles.columns, cs.ltr, getColumnBox(undefined, getFlex(columns.slice(from, to)))]}>{cells.slice(from, to)}</View>
          ) : null}
          {cells.slice(to)}
        </View>
      </View>
    </ThemeScope>
  );
};
