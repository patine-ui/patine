import { IS_WEB } from '@/core/core.constants';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels } from '@/core/theme/ThemeProvider';
import { PhotoCropper } from './components/PhotoCropper';
import { PhotoFace } from './components/PhotoFace';
import { PhotoStatus } from './components/PhotoStatus';
import { useDropPicture } from './hooks/useDropPicture';
import { usePhotoField } from './hooks/usePhotoField';
import { PHOTO_LOOK } from './photofield.constants';
import { styles } from './photofield.styles';
import type { PhotoFieldProps } from './photofield.types';

/**
 * A profile photo from choose to done, on the avatar itself: add, move and crop, watch it take its color as it goes up, then
 * change or remove it. Your picker (`onPick`, built in on the web) and your upload (`onUpload`).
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
  disabled = false,
  labels: labelsProp,
  theme,
  style,
  styles: slots,
  testID,
}: PhotoFieldProps) => {
  const words = useLabels();
  const labels = { ...words.photoField, ...labelsProp };
  const field = usePhotoField({ value, defaultValue, onValueChange, onPick, onUpload, maxSize, labels });
  const { step, placed } = field;
  const drop = useDropPicture(!disabled && step.at === 'rest', field.take);

  const busy = step.at === 'uploading' || step.at === 'stopped';
  const progress = step.at === 'uploading' ? (step.progress ?? 0) : 0;
  return (
    <ThemeScope theme={theme}>
      <View ref={drop.root} style={[styles.field, disabled && styles.disabled, style]} testID={testID}>
        {step.at === 'crop' ? (
          <PhotoCropper
            key={step.source.uri}
            source={step.source}
            shape={shape}
            labels={labels}
            styles={slots}
            onUse={(crop) => field.use(step.source, crop)}
            onCancel={field.cancel}
            testID={testID}
          />
        ) : (
          <>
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
              onAdd={disabled || !(onPick || IS_WEB) ? undefined : field.pick}
              style={slots?.photo}
              testID={testID ? `${testID}-photo` : undefined}
            />
            <PhotoStatus
              step={step}
              hasPhoto={!!field.value}
              unreadable={field.unreadable}
              canPick={!!onPick || IS_WEB}
              canDrop={IS_WEB && !disabled}
              disabled={disabled}
              labels={labels}
              styles={slots}
              onPick={field.pick}
              onRemove={field.remove}
              onCancel={field.cancel}
              onRetry={field.retry}
            />
          </>
        )}
      </View>
    </ThemeScope>
  );
};
