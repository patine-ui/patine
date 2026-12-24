import { useEffect, useRef } from 'react';
import type { AccessibilityActionEvent, HostInstance, KeyDownEvent } from 'react-native';

import { focusRing } from '@/core/a11y/a11y.utils';
import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { FeelView } from '@/core/animation/feel';
import { useCarryStyle } from '@/core/animation/hooks/useCarryStyle';
import { IS_WEB } from '@/core/core.constants';
import { useSpokenHint } from '@/core/primitives/SpokenHint';
import { Pressable } from '@/core/primitives/View';
import { SortableRowCtx } from '@/display/sortable/SortableContext';
import { LIFT_DELAY_MS, MOVE_ACTION, SORT_ACTIVATION, SORTABLE_LOOK } from '@/display/sortable/sortable.constants';
import { styles, themed } from '@/display/sortable/sortable.styles';
import type { SortableRowProps } from '@/display/sortable/sortable.types';

const KEYS = { space: ' ', enter: 'Enter', escape: 'Escape', up: 'ArrowUp', down: 'ArrowDown' } as const;

/**
 * One row: it makes way while another is dragged, follows the finger when lifted, and on the web picks up with Space,
 * moves with the arrow keys and drops with Space, Enter or Escape. Screen readers get Move up and Move down actions.
 */
export const SortableRow = ({
  itemKey,
  index,
  count,
  shift,
  active,
  dragging,
  grabbed,
  label,
  labels,
  activation,
  disabled,
  theme,
  onLayout,
  onLift,
  onRelease,
  onMove,
  onGrab,
  children,
}: SortableRowProps) => {
  const look = SORTABLE_LOOK;
  const ref = useRef<HostInstance>(null);
  const focus = useFocusVisible();
  const hint = useSpokenHint(disabled ? undefined : labels.keyboardHint);
  const { offset, style: carry } = useCarryStyle({
    shift,
    carried: active,
    moving: dragging,
    scale: look.scale,
    spring: theme.motion.springs.snap,
  });
  const raised = active || grabbed;
  const lift = () => onLift(index, offset);

  // A keyboard move re-renders the row elsewhere in the list: keep focus on it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: refocus when the index changes.
  useEffect(() => {
    if (grabbed) (ref.current as unknown as { focus?: () => void } | null)?.focus?.();
  }, [index, grabbed]);

  const onKeyDown = (e: KeyDownEvent) => {
    if (disabled || e.target !== e.currentTarget) return;
    const { key } = e.nativeEvent;
    const handled =
      key === KEYS.space || key === KEYS.enter
        ? () => onGrab(grabbed ? null : itemKey)
        : key === KEYS.escape && grabbed
          ? () => onGrab(null)
          : grabbed && (key === KEYS.up || key === KEYS.down)
            ? () => onMove(index, key === KEYS.up ? -1 : 1)
            : null;
    if (!handled) return;
    e.preventDefault();
    e.stopPropagation();
    handled();
  };

  const actions = [
    ...(index > 0 ? [{ name: MOVE_ACTION.up, label: labels.moveUp }] : []),
    ...(index < count - 1 ? [{ name: MOVE_ACTION.down, label: labels.moveDown }] : []),
  ];
  const a11y = IS_WEB
    ? {
        role: 'listitem' as const,
        'aria-label': label,
        ...hint?.describedBy,
        focusable: !disabled,
        onKeyDown,
        onFocus: focus.onFocus,
        onBlur: () => {
          focus.onBlur();
          if (grabbed) onGrab(null);
        },
      }
    : {
        accessible: true,
        'aria-label': label,
        accessibilityActions: disabled ? undefined : actions,
        onAccessibilityAction: (e: AccessibilityActionEvent) => onMove(index, e.nativeEvent.actionName === MOVE_ACTION.up ? -1 : 1),
      };

  return (
    <FeelView
      ref={ref}
      onLayout={(e) => onLayout(itemKey, { y: e.nativeEvent.layout.y, height: e.nativeEvent.layout.height })}
      style={[raised && [styles.raised, themed(theme).raised], focus.focusVisible && focusRing(theme.colors.primary), carry]}
      {...a11y}
    >
      {hint?.node}
      <SortableRowCtx.Provider value={{ theme, active, disabled, lift, release: onRelease }}>
        {activation === SORT_ACTIVATION.longPress && !disabled ? (
          <Pressable
            accessible={false}
            tabIndex={-1}
            delayLongPress={LIFT_DELAY_MS}
            onLongPress={lift}
            onPressOut={onRelease}
            style={styles.press}
          >
            {children}
          </Pressable>
        ) : (
          children
        )}
      </SortableRowCtx.Provider>
    </FeelView>
  );
};
