import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { Cropper } from './components/Cropper';
import { Unreadable } from './components/Unreadable';
import { useCut } from './hooks/useCut';
import { CROP_LOOK } from './photocrop.constants';
import { styles, themed } from './photocrop.styles';
import type { PhotoCropProps } from './photocrop.types';

/**
 * A picture cut to the place it goes: a logo, a post, a cover. Drag, pinch or scroll, straighten on a ruler, choose a shape, and
 * see the cut where it will be. Gives the rectangle and the turn everywhere, and on the web the cut file.
 */
export const PhotoCrop = ({
  source,
  shapes = [...CROP_LOOK.shapes],
  straighten = true,
  onUse,
  maxSize,
  labels: labelsProp,
  theme: themeProp,
  style,
  styles: slots,
  testID,
  ...rest
}: PhotoCropProps) => {
  const theme = useTheme(themeProp);
  const words = useLabels();
  const labels = { ...words.photoCrop, ...labelsProp };
  const { photo, failed, busy, use } = useCut(source, onUse, maxSize);
  const [width, setWidth] = useState(0);
  /** With a size given it is drawn unread: this is the address that then didn't open. */
  const [broken, setBroken] = useState<string>();
  const wide = width >= CROP_LOOK.wide;
  const across = wide
    ? Math.min(CROP_LOOK.stage, Math.min(width, CROP_LOOK.card) - CROP_LOOK.side - 80)
    : Math.min(width, CROP_LOOK.narrow);
  const stage = {
    width: across,
    height: Math.round(across * (wide ? CROP_LOOK.tall : CROP_LOOK.narrowTall)),
  };
  return (
    <ThemeScope theme={themeProp}>
      <View style={[styles.root, style]} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} testID={testID}>
        {width ? (
          <View style={[wide ? [styles.card, themed(theme).card] : styles.root, slots?.card]}>
            {photo && photo.uri !== broken ? (
              <Cropper
                key={photo.uri}
                {...rest}
                source={photo}
                shapes={shapes}
                straighten={straighten}
                stage={stage}
                margin={CROP_LOOK.margin}
                wide={wide}
                labels={labels}
                busy={busy}
                styles={slots}
                onUse={use}
                onBroken={() => setBroken(photo.uri)}
                testID={testID}
              />
            ) : failed || photo ? (
              <Unreadable labels={labels} onAnother={rest.onAnother} onCancel={rest.onCancel} />
            ) : null}
          </View>
        ) : null}
      </View>
    </ThemeScope>
  );
};
