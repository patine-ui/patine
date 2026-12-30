import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { cs } from '@/core/core.styles';
import { FormValue } from '@/core/primitives/FormValue';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { GRAB_HAND } from '@/core/utils/cursor.utils';
import { MarkLabels } from './components/MarkLabels';
import { SliderThumb } from './components/SliderThumb';
import { SliderTrack } from './components/SliderTrack';
import { ValueLabel } from './components/ValueLabel';
import { useSlider } from './hooks/useSlider';
import { styles, themed } from './slider.styles';
import type { SliderProps } from './slider.types';

/** A slider: one thumb, or two with `range`. A thumb goes exactly where the finger does and springs to its value when let go. */
export const Slider = (props: SliderProps) => {
  const { disabled, minimumIcon, maximumIcon, style, styles: slots, theme: themeProp, testID } = props;
  const theme = useTheme(themeProp);
  const slider = useSlider(props);
  const { focusVisible, onFocus, onBlur } = useFocusVisible();
  // A single thumb is reached by its whole track, as the phones' own sliders are.
  const [first] = slider.thumbs;
  const alone = slider.thumbs.length === 1;

  return (
    <ThemeScope theme={themeProp}>
      <View
        style={[
          styles.row,
          themed(theme).row,
          slider.reserveValueLabel && styles.reserveValueLabel,
          disabled && styles.disabled,
          slots?.container,
          style,
        ]}
        testID={testID}
      >
        {minimumIcon}
        {/* Gestures need a root above them; one of its own spares the app from adding it. */}
        <DragRoot style={styles.column}>
          <DragArea gesture={slider.touch.gesture} touchAction="pan-y">
            <View
              ref={slider.touch.node}
              style={[styles.track, disabled && styles.noCursor, cs.noOutline]}
              onLayout={slider.onLayout}
              {...slider.touch.hoverHandlers}
              {...(disabled ? null : GRAB_HAND)}
              {...(alone && first ? first.adjustable : null)}
              onFocus={alone ? onFocus : undefined}
              onBlur={alone ? onBlur : undefined}
              testID={testID ? `${testID}-track` : undefined}
            >
              <SliderTrack {...slider.fill} marks={slider.marks} geometry={slider.geometry} theme={theme} slots={slots} />
              {slider.thumbs.map((thumb) => (
                <SliderThumb
                  key={thumb.key}
                  thumb={thumb}
                  alone={alone}
                  ringed={alone && focusVisible}
                  hover={slider.touch.hover}
                  geometry={slider.geometry}
                  theme={theme}
                  slots={slots}
                  testID={testID ? `${testID}-thumb-${thumb.key}` : undefined}
                />
              ))}
              {slider.thumbs.map((thumb) =>
                thumb.showValueLabel ? (
                  <ValueLabel key={thumb.key} thumb={thumb} geometry={slider.geometry} theme={theme} slots={slots} />
                ) : null
              )}
            </View>
          </DragArea>
          {slider.markLabels.length > 0 ? <MarkLabels labels={slider.markLabels} slots={slots} /> : null}
        </DragRoot>
        {maximumIcon}
      </View>
      <FormValue name={props.name} disabled={disabled} {...slider.form} />
    </ThemeScope>
  );
};
