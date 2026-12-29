import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { useGrow } from '@/core/animation/hooks/useGrow';
import { IS_WEB } from '@/core/core.constants';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { Cropper } from '@/inputs/photocrop/components/Cropper';
import { PhotoActions } from './components/PhotoActions';
import { PhotoFace } from './components/PhotoFace';
import { PhotoStatus } from './components/PhotoStatus';
import { useDropPicture } from './hooks/useDropPicture';
import { usePhotoField } from './hooks/usePhotoField';
import { PHOTO_LOOK } from './photofield.constants';
import { squareOf, styles, themed } from './photofield.styles';
import type { PhotoFieldProps } from './photofield.types';

/**
 * A profile photo from choose to done, on the avatar itself: add, move and crop, watch it take its color as it goes up, then
 * change or remove it. Your picker (`onPick`, built in on the web) and your upload (`onUpload`). Where there is room it is a
 * card with the photo beside its words, and the whole card takes a dropped picture.
 */
export const PhotoField = ({
  value,
  defaultValue,
  onValueChange,
  onPick,
  onUpload,
  name,
  size = PHOTO_LOOK.size,
  shape = 'circle',
  maxSize,
  maxBytes,
  disabled = false,
  labels: labelsProp,
  theme: themeProp,
  style,
  styles: slots,
  testID,
}: PhotoFieldProps) => {
  const theme = useTheme(themeProp);
  const words = useLabels();
  const labels = { ...words.photoField, ...labelsProp };
  const field = usePhotoField({ value, defaultValue, onValueChange, onPick, onUpload, maxSize, maxBytes, labels });
  const { step, placed } = field;
  const drop = useDropPicture(!disabled && step.at === 'rest', field.drop);
  const [width, setWidth] = useState(0);

  const wide = width >= PHOTO_LOOK.wide;
  const cropping = step.at === 'crop';
  const stage = wide || !width ? PHOTO_LOOK.stage : Math.min(PHOTO_LOOK.stage, width);
  const grow = useGrow(cropping, { rest: size, open: stage, window: stage }, theme.motion.springs.heavy);

  const busy = step.at === 'uploading' || step.at === 'stopped';
  const progress = step.at === 'uploading' ? (step.progress ?? 0) : 0;
  const canPick = !!onPick || IS_WEB;
  const paint = themed(theme);
  const onFace = step.at === 'rest' && !!field.value && !disabled;
  return (
    <ThemeScope theme={themeProp}>
      <View
        style={[styles.field, disabled && styles.disabled, style]}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        testID={testID}
      >
        <View ref={drop.root} style={[wide ? [styles.card, paint.card] : styles.bare, wide && drop.over && paint.held, slots?.card]}>
          {step.at === 'crop' ? (
            <Cropper
              key={step.source.uri}
              source={step.source}
              shapes={[shape]}
              stage={{ width: stage, height: stage }}
              renderPreview={
                wide
                  ? ({ cut }) => (
                      <View style={styles.previews}>
                        {PHOTO_LOOK.previews.map((side) => (
                          <View key={side}>{cut(side)}</View>
                        ))}
                      </View>
                    )
                  : undefined
              }
              wide={wide}
              labels={labels}
              grow={grow}
              styles={slots}
              onUse={({ crop }) => field.use(step.source, crop)}
              onCancel={field.cancel}
              testID={testID}
            />
          ) : (
            <View style={wide ? styles.row : styles.column}>
              <FeelView style={[styles.box, squareOf(size), grow.box]}>
                <FeelView style={[squareOf(size), grow.small]}>
                  <PhotoFace
                    src={field.value ?? undefined}
                    photo={busy ? step.photo : placed}
                    colored={busy ? progress : undefined}
                    edge={step.at === 'uploading' && step.progress !== undefined}
                    name={name ?? labels.field}
                    size={size}
                    shape={shape}
                    arrived={field.arrived}
                    over={drop.over}
                    reading={field.reading}
                    actions={
                      onFace ? (
                        <PhotoActions
                          size={size}
                          shape={shape}
                          arriving={field.arrived > 0}
                          onCard={wide}
                          style={slots?.action}
                          canPick={canPick}
                          labels={labels}
                          onPick={field.pick}
                          onRemove={field.remove}
                        />
                      ) : undefined
                    }
                    onAdd={disabled || !canPick || field.reading ? undefined : field.pick}
                    style={slots?.photo}
                    testID={testID ? `${testID}-photo` : undefined}
                  />
                </FeelView>
              </FeelView>
              <PhotoStatus
                step={step}
                hasPhoto={!!field.value}
                onFace={onFace}
                problem={field.problem}
                maxBytes={maxBytes}
                name={name}
                wide={wide}
                over={drop.over}
                canPick={canPick}
                canDrop={IS_WEB && !disabled}
                disabled={disabled || field.reading}
                labels={labels}
                styles={slots}
                canUndo={field.canUndo}
                onPick={field.pick}
                onUndo={field.undo}
                onRemove={field.remove}
                onCancel={field.cancel}
                onRetry={field.retry}
              />
            </View>
          )}
        </View>
      </View>
    </ThemeScope>
  );
};
