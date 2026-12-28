import { Button } from '@/actions/button/Button';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { CropMark } from '@/inputs/photocrop/components/CropMarks';
import { PHOTO_LOOK } from '@/inputs/photofield/photofield.constants';
import { styles } from '@/inputs/photofield/photofield.styles';
import type { PhotoFieldLabels, PhotoFieldProps, PhotoProblem, PhotoStep } from '@/inputs/photofield/photofield.types';
import { toPercent } from '@/inputs/photofield/photofield.utils';

export interface PhotoStatusProps {
  step: Exclude<PhotoStep, { at: 'crop' }>;
  hasPhoto: boolean;
  /** Change and Remove stand on the photo, so none are drawn here */
  onFace: boolean;
  problem?: PhotoProblem;
  maxBytes?: number;
  name?: string;
  wide: boolean;
  /** A file is held over the field */
  over: boolean;
  canPick: boolean;
  canDrop: boolean;
  disabled: boolean;
  labels: PhotoFieldLabels;
  styles?: PhotoFieldProps['styles'];
  /** The last Remove can be taken back */
  canUndo: boolean;
  onPick: () => void;
  onUndo: () => void;
  onRemove: () => void;
  onCancel: () => void;
  onRetry: () => void;
}

/** By the avatar: what is going on, and what can be done about it. */
export const PhotoStatus = ({
  step,
  hasPhoto,
  onFace,
  problem,
  maxBytes = PHOTO_LOOK.maxBytes,
  name,
  wide,
  over,
  canPick,
  canDrop,
  disabled,
  labels,
  styles: slots,
  canUndo,
  onPick,
  onUndo,
  onRemove,
  onCancel,
  onRetry,
}: PhotoStatusProps) => {
  const box = [wide ? styles.sideStatus : styles.status, slots?.status];
  const row = [wide ? styles.actionsStart : styles.actions, slots?.actions];
  const cancel = (
    <Button
      variant="secondary"
      size={wide || step.at === 'stopped' ? 'default' : 'sm'}
      startIcon={<CropMark name="close" />}
      onPress={onCancel}
    >
      {labels.cancel}
    </Button>
  );
  const heading = (text: string) => (
    <Text size={wide ? 'xl' : 'md'} weight="semibold" font="numeric">
      {text}
    </Text>
  );
  if (step.at === 'uploading')
    return (
      <View style={box}>
        {heading(labels.uploading(toPercent(step.progress)))}
        {cancel}
      </View>
    );
  if (step.at === 'stopped')
    return (
      <View style={box}>
        <Text color="danger" weight="semibold">
          {labels.stopped}
        </Text>
        <View style={row}>
          <Button startIcon={<CropMark name="retry" />} onPress={onRetry}>
            {labels.retry}
          </Button>
          {cancel}
        </View>
      </View>
    );
  return (
    <View style={box}>
      {wide ? heading(over ? labels.dropNow : hasPhoto && name ? name : labels.field) : null}
      {wide && canDrop && !hasPhoto && !problem ? <Text color="textSecondary">{labels.dropCard}</Text> : null}
      {problem && !over ? (
        <Text color="danger">{problem === 'tooBig' ? labels.tooBig(Math.round(maxBytes / 1024 / 1024)) : labels[problem]}</Text>
      ) : null}
      {wide && hasPhoto && !over ? (
        <>
          {name ? <Text color="textSecondary">{labels.field}</Text> : null}
          {onFace && canDrop ? (
            <Text size="sm" color="textSecondary">
              {labels.dropReplace}
            </Text>
          ) : null}
        </>
      ) : null}
      {canUndo && !problem ? <Text color="textSecondary">{labels.removed}</Text> : null}
      {onFace ? null : (
        <View style={row}>
          {canPick ? (
            <Button
              variant={hasPhoto ? 'secondary' : 'default'}
              size={hasPhoto || wide ? 'default' : 'lg'}
              startIcon={<CropMark name="camera" />}
              disabled={disabled}
              onPress={onPick}
            >
              {hasPhoto ? labels.change : labels.add}
            </Button>
          ) : null}
          {canUndo ? (
            <Button
              variant="secondary"
              size={wide ? 'default' : 'lg'}
              startIcon={<CropMark name="retry" />}
              disabled={disabled}
              onPress={onUndo}
            >
              {labels.undo}
            </Button>
          ) : null}
          {hasPhoto ? (
            <Button variant="secondary" startIcon={<CropMark name="trash" />} disabled={disabled} onPress={onRemove}>
              {labels.remove}
            </Button>
          ) : null}
        </View>
      )}
      {!wide && canDrop && !hasPhoto ? (
        <Text size="sm" color="textSecondary">
          {over ? labels.dropNow : labels.drop}
        </Text>
      ) : null}
    </View>
  );
};
