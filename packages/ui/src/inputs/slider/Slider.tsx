import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { MarkLabels } from './components/MarkLabels';
import { SliderThumb } from './components/SliderThumb';
import { SliderTrack } from './components/SliderTrack';
import { ValueLabel } from './components/ValueLabel';
import { useSlider } from './hooks/useSlider';
import { styles, themed } from './slider.styles';
import type { SliderProps } from './slider.types';

/** A slider: one thumb, or two with `range`. */
export const Slider = (props: SliderProps) => {
  const { disabled, minimumIcon, maximumIcon, style, styles: slots, theme: themeProp, testID } = props;
  const theme = useTheme(themeProp);
  const slider = useSlider(props);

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
        <View style={styles.column}>
          <View
            style={[styles.track, disabled && styles.noCursor]}
            onLayout={slider.onLayout}
            {...slider.panHandlers}
            testID={testID ? `${testID}-track` : undefined}
          >
            <SliderTrack segments={slider.segments} marks={slider.marks} look={slider.look} theme={theme} slots={slots} />
            {slider.thumbs.map((thumb) => (
              <SliderThumb
                key={thumb.key}
                thumb={thumb}
                look={slider.look}
                theme={theme}
                slots={slots}
                testID={testID ? `${testID}-thumb-${thumb.key}` : undefined}
              />
            ))}
            {slider.thumbs.map((thumb) =>
              thumb.showValueLabel ? (
                <ValueLabel key={thumb.key} x={thumb.x} text={thumb.valueText} look={slider.look} theme={theme} slots={slots} />
              ) : null
            )}
          </View>
          {slider.markLabels.length > 0 ? <MarkLabels labels={slider.markLabels} slots={slots} /> : null}
        </View>
        {maximumIcon}
      </View>
    </ThemeScope>
  );
};
