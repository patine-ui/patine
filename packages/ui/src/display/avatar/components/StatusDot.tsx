import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { STATUS_MARK } from '@/display/avatar/avatar.constants';
import { styles, themed } from '@/display/avatar/avatar.styles';
import type { AvatarStatus } from '@/display/avatar/avatar.types';
import { getStatusBox } from '@/display/avatar/avatar.utils';

/** Someone's status in the avatar's corner. Each one has its own shape, so it doesn't rest on telling the colors apart. */
export const StatusDot = ({ status, side }: { status: AvatarStatus; side: number }) => {
  const sheet = themed(useTheme());
  const mark = STATUS_MARK[status];
  return (
    <View style={[styles.status, getStatusBox(side), sheet.cutout]}>
      <View style={[styles.dot, sheet.dot, sheet[status]]}>
        {mark === 'crescent' ? <View style={[sheet.crescent, sheet.cutout]} /> : null}
        {mark === 'bar' ? <View style={[sheet.bar, sheet.cutout]} /> : null}
        {mark === 'ring' ? <View style={[sheet.hollow, sheet.cutout]} /> : null}
      </View>
    </View>
  );
};
