import { createStyles } from '@/core/theme/theme.utils';
import { SKELETON_LOOK } from './skeleton.constants';

export const themed = createStyles((t) => ({
  bone: { backgroundColor: t.colors[SKELETON_LOOK.fill] },
}));
