import { Platform } from 'react-native';

import type { TextProps } from './primitives.types';

type VariantLook = Pick<TextProps, 'size' | 'weight' | 'font' | 'color' | 'italic' | 'leading' | 'tracking' | 'transform'>;

/** What each variant sets; a prop on the Text wins over it. */
export const TEXT_VARIANT = {
  lead: { size: 'lg', color: 'textSecondary', leading: 'normal' },
  caption: { size: 'sm', color: 'textSecondary', leading: 'normal' },
  overline: { size: 'xs', weight: 'semibold', color: 'textSecondary', tracking: 'wider', transform: 'uppercase' },
  quote: { size: 'lg', italic: true, leading: 'normal' },
  code: { font: 'mono' },
} as const satisfies Record<string, VariantLook>;

/** Line height as a multiple of the size. */
export const LEADING = { tight: 1.15, normal: 1.4, relaxed: 1.65 } as const;

/** Letter spacing as a part of the size. */
export const TRACKING_EM = { tight: -0.025, normal: 0, wide: 0.03, wider: 0.09 } as const;

/** React Native Web draws these roles as `<blockquote>` and `<code>`; iOS and Android have no such role. */
export const WEB_ROLE: Partial<Record<keyof typeof TEXT_VARIANT, string>> = { quote: 'blockquote', code: 'code' };

/** `wrap` on iOS and Android, where it's a prop of Text. The web takes it as a style. */
export const NATIVE_WRAP: Record<NonNullable<TextProps['wrap']>, Pick<TextProps, 'lineBreakStrategyIOS' | 'textBreakStrategy'>> = {
  balance: Platform.select({ ios: { lineBreakStrategyIOS: 'push-out' }, android: { textBreakStrategy: 'balanced' }, default: {} }),
  pretty: Platform.select({ ios: { lineBreakStrategyIOS: 'push-out' }, android: { textBreakStrategy: 'highQuality' }, default: {} }),
};

/** The bar beside a quote, the box behind code, and the pen's mark, in points. */
export const TEXT_LOOK = {
  quote: { bar: 3, gap: 16 },
  code: { radius: 6, paddingHorizontal: 4 },
  mark: { radius: 4, paddingHorizontal: 2, strength: 0.18 },
} as const;
