// Pro animates with the library's own motion, which respects reduce motion.

export { announce, focusRing } from '@/core/a11y/a11y.utils';
export {
  AnimatedImage,
  AnimatedScrollView,
  AnimatedText,
  AnimatedView,
  animatedAdd,
  animatedEvent,
  animatedMultiply,
  animatedSubtract,
  createAnimatedComponent,
  createAnimatedValue,
} from '@/core/animation/animated';
export { Input } from '@/core/primitives/Input';
// React Native's Modal in the provider's direction, safe under StrictMode on the web. `Modal` at the root is the full-screen component.
export { Modal as BaseModal } from '@/core/primitives/Modal';
export type { PortalHostProps, PortalProps } from '@/core/primitives/Portal';
export { Portal, PortalHost } from '@/core/primitives/Portal';
export type { InputProps, ScrollProps, VirtualListProps } from '@/core/primitives/primitives.types';
export { Scroll } from '@/core/primitives/Scroll';
export type { SlotProps } from '@/core/primitives/Slot';
export { Slot } from '@/core/primitives/Slot';
export { Span } from '@/core/primitives/Span';
export { Pressable } from '@/core/primitives/View';
export { VirtualList } from '@/core/primitives/VirtualList';
export type { VisuallyHiddenProps } from '@/core/primitives/VisuallyHidden';
export { VisuallyHidden } from '@/core/primitives/VisuallyHidden';
export { GRID_RANK } from './a11y/a11y.constants';
export { gridKeys, useFocusGrid, useGridCell } from './a11y/hooks/useFocusGrid';
export { useFocusVisible } from './a11y/hooks/useFocusVisible';
export { useRovingGroup, useRovingItem } from './a11y/hooks/useRovingFocus';
export {
  catchValue,
  DURATION,
  EASE_OUT,
  type Fan,
  FanItem,
  type FanItemProps,
  type FanOptions,
  FanView,
  type FanViewProps,
  FeelView,
  type Flip,
  type FlipOptions,
  FlipView,
  type FlipViewProps,
  type Hinge,
  type HingeOptions,
  HingeView,
  type HingeViewProps,
  type Hover,
  type Peel,
  type PeelOptions,
  PeelView,
  type PeelViewProps,
  SIGNATURE_SPRINGS,
  spring,
  timing,
  useAnimatedTo,
  useAnimatedToggle,
  useAnimatedValue,
  useBlink,
  useCollapse,
  useCycle,
  useFan,
  useFanItem,
  useFieldInView,
  useFlip,
  useGlowStyle,
  useHinge,
  useHover,
  useKeyboardHeight,
  useLiftStyle,
  usePeel,
  usePop,
  usePresence,
  usePressFeel,
  usePulse,
  useReducedMotion,
  useSlideIn,
  useSpringTo,
  withFeel,
} from './animation';
export { IS_WEB } from './core.constants';
export type {
  DeepPartial,
  FocusGrid,
  GridCellOptions,
  Locale,
  OpenStateProps,
  ReturnFocusProps,
  RovingAxis,
  RovingEntry,
  RovingGroup,
  RovingItem,
  SlotStyles,
  ThemableProps,
  TouchableProps,
  TouchableState,
  TriggeredOpenProps,
} from './core.types';
export { FeedbackScope, type FeedbackScopeProps, useFeedback } from './feedback/FeedbackScope';
export {
  canPlayHaptics,
  canPlaySounds,
  getFeedback,
  giveFeedback,
  giveStep,
  giveTick,
  isSoundOn,
  playHaptic,
  playSound,
  setFeedback,
  watchFeedback,
} from './feedback/feedback';
export { SAMPLE_RATE } from './feedback/feedback.constants';
export type {
  CustomSound,
  FeedbackEvent,
  FeedbackOptions,
  GiveOptions,
  HapticName,
  HapticOptions,
  HapticPlayer,
  PlayOptions,
  ScopedFeedback,
  SoundName,
  SoundPlayer,
  SoundVoice,
} from './feedback/feedback.types';
export { SOUNDS } from './feedback/sound.constants';
export { synth, toWav } from './feedback/sound.utils';
export { useControllableState } from './hooks/useControllableState';
export { hasFinePointer, useFinePointer } from './hooks/useFinePointer';
export { useMeasure } from './hooks/useMeasure';
export { useOnScreen } from './hooks/useOnScreen';
export { InertView } from './primitives/InertView';
export { Touchable } from './primitives/Touchable';
export { useBackButton } from './primitives/useBackButton';
export { ContentColor, useContentColor } from './theme/ContentColor';
export { RELIEF, SIGNATURE_ACCENTS, SIGNATURE_INK, SIGNATURE_RADII } from './theme/kit.constants';
export type { KitAccent, KitColor, KitInk, KitTones } from './theme/kit.types';
export { contrastOf, mixColors, standOut, toTones, wash } from './theme/kit.utils';
export { DEFAULT_LABELS } from './theme/labels.constants';
export type {
  ActivityLabels,
  CommandLabels,
  DataTableLabels,
  Labels,
  QueryStateLabels,
  ShellLabels,
  UploadLabels,
  WizardLabels,
} from './theme/labels.types';
export {
  PatineProvider,
  ThemeScope,
  useDirection,
  useLabels,
  usePlatform,
  useTheme,
} from './theme/ThemeProvider';
export {
  DENSITY,
  darkTheme,
  FONT_ROLE,
  lightTheme,
  SHADOW_LEVEL,
  TABULAR,
  TEXT_SIZE,
  TEXT_WEIGHT,
} from './theme/theme.constants';
export type {
  ChartPalette,
  ColorScheme,
  Density,
  FontFaces,
  FontRole,
  LayoutDirection,
  PatineProviderProps,
  PlatformOS,
  ShadowLevel,
  TextSize,
  TextWeight,
  Theme,
} from './theme/theme.types';
export { createStyles, createTheme, fontFace, mergeTheme, stepShadow, textStyle, tightened } from './theme/theme.utils';
export { useKit } from './theme/useKit';
export { toVisualOrder } from './utils/bidi.utils';
export { readColor } from './utils/color.utils';
export { GRAB_SURFACE, POINT_SURFACE } from './utils/cursor.utils';
export * from './utils/date.utils';
export { holdCursor } from './utils/holdCursor';
export { getAnchorProps, openHref } from './utils/href.utils';
export { formatNumber } from './utils/intl.utils';
export { createPanResponder } from './utils/pan.utils';
export { fillOf, fromLeft, inkOf, squareOf } from './utils/style.utils';
export { clamp, lerp } from './utils/track.utils';
