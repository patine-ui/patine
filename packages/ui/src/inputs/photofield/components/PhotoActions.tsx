import { IconButton } from '@/actions/iconbutton/IconButton';
import { FeelView } from '@/core/animation/feel';
import { useEnter } from '@/core/animation/hooks/useEnter';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { CropMark } from '@/inputs/photocrop/components/CropMarks';
import { PHOTO_LOOK } from '@/inputs/photofield/photofield.constants';
import { edgePlaces, styles, themed } from '@/inputs/photofield/photofield.styles';
import type { PhotoFieldLabels, PhotoFieldProps, PhotoShape } from '@/inputs/photofield/photofield.types';
import { DropdownMenu } from '@/overlays/action/DropdownMenu';
import { Tooltip } from '@/overlays/tooltip/Tooltip';

export interface PhotoActionsProps {
  /** The picture's side */
  size: number;
  shape: PhotoShape;
  /** A photo has just arrived: the buttons come in after its color */
  arriving: boolean;
  /** They stand on the card, not on the page */
  onCard: boolean;
  canPick: boolean;
  labels: PhotoFieldLabels;
  style?: NonNullable<PhotoFieldProps['styles']>['action'];
  onPick: () => void;
  onRemove: () => void;
}

/** One button's place on the edge, coming in in its turn. */
const Arrival = ({ place, turn, arriving, children }: { place: object; turn: number; arriving: boolean; children: React.ReactNode }) => {
  const theme = useTheme();
  const enter = useEnter(arriving, arriving ? PHOTO_LOOK.after + turn * PHOTO_LOOK.apart : 0, theme.motion.springs.bounce, {
    y: 14,
    scaleFrom: 0.5,
  });
  return (
    <View style={place} pointerEvents="box-none">
      <FeelView style={enter}>{children}</FeelView>
    </View>
  );
};

/** Change and Remove, standing on the edge of the finished photo. A small one has a single button that opens both. */
export const PhotoActions = ({ size, shape, arriving, onCard, canPick, labels, style, onPick, onRemove }: PhotoActionsProps) => {
  const theme = useTheme();
  const ring = [themed(theme)[onCard ? 'onCard' : 'onPage'], style];
  const change = {
    label: labels.change,
    mark: 'camera' as const,
    onPress: onPick,
  };
  const remove = {
    label: labels.remove,
    mark: 'trash' as const,
    onPress: onRemove,
  };
  const actions = canPick ? [change, remove] : [remove];
  const places = edgePlaces(size, shape === 'circle' ? size / 2 : theme.radius.md);
  return (
    <View style={styles.layer} pointerEvents="box-none">
      {size < PHOTO_LOOK.small ? (
        <Arrival place={places.corner} turn={0} arriving={arriving}>
          <DropdownMenu
            aria-label={labels.edit}
            actions={actions.map(({ label, mark, onPress }) => ({
              label,
              icon: <CropMark name={mark} />,
              onPress,
            }))}
          >
            <IconButton aria-label={labels.edit} size="sm" variant="secondary" shape="circle" style={ring}>
              <CropMark name="camera" />
            </IconButton>
          </DropdownMenu>
        </Arrival>
      ) : (
        actions.map(({ label, mark, onPress }, turn) => (
          <Arrival key={mark} place={places.pair[turn] as object} turn={turn} arriving={arriving}>
            <Tooltip content={label}>
              <IconButton aria-label={label} size="sm" variant="secondary" shape="circle" style={ring} onPress={onPress}>
                <CropMark name={mark} />
              </IconButton>
            </Tooltip>
          </Arrival>
        ))
      )}
    </View>
  );
};
