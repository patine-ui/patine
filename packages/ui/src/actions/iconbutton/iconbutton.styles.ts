import { createStyles } from '@/core/theme/theme.utils';

export const themed = createStyles((t) => ({
  square: { borderRadius: t.radius.md },
  circle: { borderRadius: t.radius.full },
}));
