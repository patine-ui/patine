import type { GestureResponderEvent, PressableStateCallbackType, StyleProp, ViewStyle } from 'react-native';
import { Pressable, StyleSheet } from 'react-native';

import { hitSlopFor, focusRing as ringStyle } from '@/core/a11y/a11y.utils';
import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { useSaidDisabled } from '@/core/a11y/hooks/useSaidDisabled';
import { useTouchArea } from '@/core/a11y/hooks/useTouchArea';
import { pressWithKeys } from '@/core/a11y/press.utils';
import { rememberPress } from '@/core/a11y/readerFocus';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import type { TouchableProps, TouchableState } from '@/core/core.types';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { feedbackCount, hapticCount } from '@/core/feedback/feedback';
import { EVENTS } from '@/core/feedback/feedback.constants';
import { useTouchFeedback } from '@/core/hooks/useTouchFeedback';
import { usePlatform, useTheme } from '@/core/theme/ThemeProvider';
import { getAnchorProps, openHref } from '@/core/utils/href.utils';
import { touchSize } from '@/core/utils/touch.utils';
import { FeelPressable } from './FeelPressable';
import { useKeptTap } from './keptTaps';
import { styles as primStyles } from './primitives.styles';
import { ScalePressable } from './ScalePressable';
import { useSpokenHint } from './SpokenHint';
import { TouchFeedback } from './TouchFeedback';

const AT_REST: PressableStateCallbackType = { pressed: false };

/** The one of several that is picked already. Pressing it changes nothing, and says so. */
const isPicked = (role: TouchableProps['role'], props: Pick<TouchableProps, 'aria-checked' | 'aria-selected'>) =>
  (role === 'radio' && props['aria-checked'] === true) || (role === 'tab' && props['aria-selected'] === true);

/**
 * Anything pressable. Built in: the theme's hover tint (unless `hover` is false) and press dim, clipped to its own corners; with
 * `pressFeel` it rises under a mouse and gives under a press; a focus ring on keyboard focus; the disabled state, announced and dimmed; and under a
 * finger, on phones and in a browser, a touch area of at least 44pt.
 */
export const Touchable = ({
  ref,
  theme: themeProp,
  ripple = true,
  hover = true,
  feedbackColor,
  pressScale = false,
  pressFeel = false,
  focusRing = true,
  feedback: feedbackProp,
  minTarget = true,
  href,
  external = false,
  role,
  onPress,
  disabled,
  hitSlop,
  focusable,
  style,
  children,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  onFocus,
  onBlur,
  onKeyDown,
  onTouchEnd,
  ...rest
}: TouchableProps) => {
  const { giveFeedback, playHaptic, playSound } = useFeedback();
  const theme = useTheme(themeProp);
  // Without this, what no press does anything to would still tint, and the browser's Pressable would show a pointer over it.
  const pressable = !!(onPress || href || onPressIn || rest.onLongPress) && !rest['aria-disabled'];
  const feedback = feedbackProp ?? (isPicked(role, rest) ? 'stay' : 'press');
  const moves = pressFeel || !!pressScale;
  const touch = useTouchFeedback(theme, !!disabled, ripple, hover && pressable, moves && typeof style === 'function');
  const focus = useFocusVisible();
  const web = usePlatform() === 'web';
  const areaRef = useTouchArea(IS_WEB && minTarget && pressable && !disabled, ref);
  const hostRef = useSaidDisabled(IS_WEB && !!rest['aria-disabled'], !!disabled, areaRef);
  const withFocus = (state: PressableStateCallbackType): TouchableState => ({
    ...state,
    focusVisible: focus.focusVisible,
  });
  const hint = useSpokenHint(rest.accessibilityHint, (rest as { 'aria-describedby'?: string })['aria-describedby']);
  const callerStyle = (state: PressableStateCallbackType) => (typeof style === 'function' ? style(withFocus(state)) : style);
  // Defaults first, so the caller's style can change any of them.
  const styleFor = (state: PressableStateCallbackType): StyleProp<ViewStyle> => [
    !pressable && primStyles.still,
    disabled && cs.disabled,
    // Where the focus came from code after a press, a browser would draw a ring of its own.
    focusRing && (focus.focusVisible ? ringStyle(theme.colors.primary) : cs.noOutline),
    focusRing === 'inset' && focus.focusVisible && cs.insetRing,
    callerStyle(state),
  ];
  const slop = hitSlop ?? (minTarget && !web ? hitSlopFor(...touchSize(StyleSheet.flatten(callerStyle(AT_REST)) ?? undefined)) : undefined);
  // Both kinds of motion add to the caller's transform, so they take the style resolved.
  const Host = pressFeel ? FeelPressable : pressScale ? ScalePressable : Pressable;
  const scaled = moves ? StyleSheet.flatten(styleFor({ pressed: touch.pressed })) : null;
  // Given a function, React Native draws the control again as it goes down and as it comes up. Only what reads the state asks for that.
  const contentFor = (state: PressableStateCallbackType) => (
    <>
      <TouchFeedback {...touch.feedback} feedbackColor={feedbackColor} shape={callerStyle(state)} />
      {hint?.node}
      {typeof children === 'function' ? children(withFocus(state)) : children}
    </>
  );

  const press =
    onPress || href
      ? (e: GestureResponderEvent) => {
          rememberPress(e?.currentTarget);
          const given = feedbackCount();
          const felt = hapticCount();
          onPress?.(e);
          openHref(e, href);
          // What it did may have an answer of its own (a switch turning on, a row picked): one press, one sound.
          // Where that was a sound alone (`playSound`), the press is still felt, and after a haptic alone still heard.
          const silent = feedbackCount() === given;
          const unfelt = hapticCount() === felt;
          if (!feedback) return;
          if (silent && unfelt) giveFeedback(feedback);
          else if (unfelt) playHaptic(EVENTS[feedback].haptic);
          else if (silent) playSound(EVENTS[feedback].sound, { volume: EVENTS[feedback].volume });
        }
      : undefined;
  const keepTap = useKeptTap(disabled ? undefined : press);

  return (
    <Host
      ref={IS_WEB ? hostRef : ref}
      // Not `false`: React Native's Pressable would write that over an `aria-disabled` given on its own.
      disabled={disabled || undefined}
      aria-disabled={!!disabled}
      hitSlop={slop}
      role={href ? 'link' : role}
      {...getAnchorProps(href, external, !!disabled)}
      focusable={focusable}
      // React Native Web's Pressable reads `tabIndex` only, so without it a group of radios would be a Tab stop each.
      tabIndex={focusable === false ? -1 : undefined}
      {...rest}
      {...hint?.describedBy}
      {...(pressFeel ? { feel: pressFeel } : null)}
      onKeyDown={
        IS_WEB
          ? (e) => {
              pressWithKeys(e);
              onKeyDown?.(e);
            }
          : onKeyDown
      }
      onPress={press}
      onTouchEnd={
        keepTap
          ? (e) => {
              keepTap(e);
              onTouchEnd?.(e);
            }
          : onTouchEnd
      }
      onPressIn={(e) => {
        focus.onPressIn();
        touch.handlers.onPressIn();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        touch.handlers.onPressOut();
        onPressOut?.(e);
      }}
      onHoverIn={(e) => {
        touch.handlers.onHoverIn();
        onHoverIn?.(e);
      }}
      onHoverOut={(e) => {
        touch.handlers.onHoverOut();
        onHoverOut?.(e);
      }}
      onFocus={(e) => {
        focus.onFocus();
        onFocus?.(e);
      }}
      onBlur={(e) => {
        focus.onBlur();
        onBlur?.(e);
      }}
      style={scaled ?? (typeof style === 'function' ? styleFor : styleFor(AT_REST))}
    >
      {typeof style === 'function' || typeof children === 'function' ? contentFor : contentFor(AT_REST)}
    </Host>
  );
};

// So a DropdownMenu or a ListItem takes it as a control of its own instead of wrapping it in another button.
Touchable.pressable = true;
