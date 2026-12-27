import { createStyles } from '@/core/theme/theme.utils';

export const themed = createStyles((t) => ({
  /** A square keeps Button's own corners. */
  square: {},
  circle: { borderRadius: t.radius.full },
}));
