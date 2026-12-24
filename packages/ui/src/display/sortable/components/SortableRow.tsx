import { useEffect, useMemo } from 'react';
import type { AccessibilityActionEvent, KeyDownEvent } from 'react-native';

import { focusRing } from '@/core/a11y/a11y.utils';
import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { DragArea } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { useCarriedRow } from '@/core/animation/hooks/useCarriedRow';
import { RowFace, RowGround, RowRing } from '@/core/components/RowLayers';
import { softRow } from '@/core/components/softRow.styles';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { useSpokenHint } from '@/core/primitives/SpokenHint';
import { GROUNDED, ListRowContext } from '@/display/list/ListRowContext';
import { SortableRowCtx } from '@/display/sortable/SortableContext';
import { MOVE_ACTION } from '@/display/sortable/sortable.constants';
import { styles } from '@/display/sortable/sortable.styles';
import type { SortableRowProps } from '@/display/sortable/sortable.types';

/**
 * One row: it gives where it's pressed, follows the hand, and makes way while another is in it. On the web the arrows go from row to
 * row; Space or Enter picks one up and puts it down, the arrows move it, and Escape puts it back.
 */
export const SortableRow = ({
  id,
  index,
  count,
  carry,
  free,
  active,
  grabbed,
  outline,
  label,
  labels,
  whole,
  theme,
  keyboard,
  children,
}: SortableRowProps) => {
  const focus = useFocusVisible();
  const hint = useSpokenHint(free ? labels.keyboardHint : undefined);
  const row = useCarriedRow(carry, { id, index, count, free, whole, grabbed });
  const { ref } = row;

  useEffect(() => keyboard.join(id, () => ref.current as unknown as { focus?: () => void } | null), [keyboard, id, ref]);
  // A keyboard move re-renders the row elsewhere in the list: keep focus on it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: refocus when the index changes.
  useEffect(() => {
    if (grabbed) keyboard.focus(index);
  }, [index, grabbed]);

  const onKeyDown = (e: KeyDownEvent) => {
    if (!free || e.target !== e.currentTarget || !keyboard.press(e.nativeEvent.key, id, index)) return;
    e.preventDefault();
    e.stopPropagation();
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
        focusable: free,
        onKeyDown,
        onFocus: focus.onFocus,
        onBlur: () => {
          focus.onBlur();
          if (grabbed) keyboard.put();
        },
      }
    : {
        accessible: true,
        'aria-label': label,
        accessibilityActions: free ? actions : undefined,
        onAccessibilityAction: (e: AccessibilityActionEvent) =>
          keyboard.move(index, index + (e.nativeEvent.actionName === MOVE_ACTION.up ? -1 : 1)),
      };
  const { hover, held, gripGesture } = row;
  const context = useMemo(
    () => ({
      theme,
      free,
      hover,
      held,
      gripGesture,
      up: grabbed && index > 0,
      down: grabbed && index < count - 1,
    }),
    [theme, free, hover, held, gripGesture, grabbed, index, count]
  );

  return (
    <DragArea gesture={row.gesture} touchAction="pan-y">
      <FeelView
        ref={ref}
        onLayout={({ nativeEvent: { layout } }) => {
          row.onSize({ width: layout.width, height: layout.height });
          carry.measured(id, layout.height);
        }}
        style={[
          softRow(theme).corner,
          // Held by keys, it has a ring of its own, that moves with it.
          cs.noOutline,
          free && whole && cs.grab,
          (active || grabbed) && styles.raised,
          focus.focusVisible && !grabbed && focusRing(theme.colors.primary),
        ]}
        {...a11y}
      >
        {hint?.node}
        <FeelView style={row.bodyStyle}>
          {outline ? <RowGround theme={theme} hover={hover} held={held} /> : null}
          <RowFace theme={theme} up={row.up} floats />
          {grabbed ? <RowRing theme={theme} /> : null}
          <SortableRowCtx.Provider value={context}>
            {outline ? <ListRowContext.Provider value={GROUNDED}>{children}</ListRowContext.Provider> : children}
          </SortableRowCtx.Provider>
        </FeelView>
        {outline ? <FeelView pointerEvents="none" style={[softRow(theme).line, row.lineStyle]} /> : null}
      </FeelView>
    </DragArea>
  );
};
