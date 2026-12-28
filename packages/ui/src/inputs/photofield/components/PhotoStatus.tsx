import { Button } from '@/actions/button/Button';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { styles } from '@/inputs/photofield/photofield.styles';
import type { PhotoFieldLabels, PhotoFieldProps, PhotoStep } from '@/inputs/photofield/photofield.types';
import { toPercent } from '@/inputs/photofield/photofield.utils';
import { PhotoMark } from './PhotoMarks';

export interface PhotoStatusProps {
  step: Exclude<PhotoStep, { at: 'crop' }>;
  hasPhoto: boolean;
  unreadable: boolean;
  canPick: boolean;
  canDrop: boolean;
  disabled: boolean;
  labels: PhotoFieldLabels;
  styles?: PhotoFieldProps['styles'];
  onPick: () => void;
  onRemove: () => void;
  onCancel: () => void;
  onRetry: () => void;
}

/** Under the avatar: what is going on, and what can be done about it. */
export const PhotoStatus = ({
  step,
  hasPhoto,
  unreadable,
  canPick,
  canDrop,
  disabled,
  labels,
  styles: slots,
  onPick,
  onRemove,
  onCancel,
  onRetry,
}: PhotoStatusProps) => {
  const cancel = (
    <Button variant="secondary" size="sm" startIcon={<PhotoMark name="close" />} onPress={onCancel}>
      {labels.cancel}
    </Button>
  );
  if (step.at === 'uploading')
    return (
      <View style={[styles.status, slots?.status]}>
        <Text font="numeric" weight="semibold">
          {labels.uploading(toPercent(step.progress))}
        </Text>
        {cancel}
      </View>
    );
  if (step.at === 'stopped')
    return (
      <View style={[styles.status, slots?.status]}>
        <Text color="danger">{labels.stopped}</Text>
        <View style={[styles.actions, slots?.actions]}>
          <Button startIcon={<PhotoMark name="retry" />} onPress={onRetry}>
            {labels.retry}
          </Button>
          {cancel}
        </View>
      </View>
    );
  return (
    <View style={[styles.status, slots?.status]}>
      {unreadable ? <Text color="danger">{labels.unreadable}</Text> : null}
      <View style={[styles.actions, slots?.actions]}>
        {canPick ? (
          <Button
            variant={hasPhoto ? 'secondary' : 'default'}
            size={hasPhoto ? 'default' : 'lg'}
            startIcon={<PhotoMark name="camera" />}
            disabled={disabled}
            onPress={onPick}
          >
            {hasPhoto ? labels.change : labels.add}
          </Button>
        ) : null}
        {hasPhoto ? (
          <Button variant="secondary" startIcon={<PhotoMark name="trash" />} disabled={disabled} onPress={onRemove}>
            {labels.remove}
          </Button>
        ) : null}
      </View>
      {canDrop && !hasPhoto ? (
        <Text size="sm" color="textSecondary">
          {labels.drop}
        </Text>
      ) : null}
    </View>
  );
};
