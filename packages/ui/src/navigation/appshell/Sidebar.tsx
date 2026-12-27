import { createContext, useContext, useId } from 'react';

import { ARROW_FOCUS } from '@/core/a11y/keyboard.utils';
import { FeelView } from '@/core/animation/feel';
import { useFinePointer } from '@/core/hooks/useFinePointer';
import { Scroll } from '@/core/primitives/Scroll';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { styles, themed } from './appshell.styles';
import type { SidebarGroupLabelProps, SidebarGroupProps, SidebarMenuItemProps, SidebarPartProps } from './appshell.types';
import { findTrail, getInsetPadding, getMarkedRow, groupKey, placeOf } from './appshell.utils';
import { Fold } from './components/Fold';
import { FoldMark } from './components/Glyphs';
import { NavRow } from './components/NavRow';
import { RailMenu } from './components/RailMenu';
import { MarkerContext, SubContext, useAppShellLayout, usePanel, useShellInfo } from './hooks/useAppShell';
import { useSidebarMarker } from './hooks/useSidebarMarker';

/** The column itself: header, content and footer, top to bottom. Arrow keys move between everything in it. */
export const Sidebar = ({ children, style }: SidebarPartProps) => (
  <View style={[styles.sidebar, style]} {...ARROW_FOCUS}>
    {children}
  </View>
);

/** Over the places: it never scrolls. */
export const SidebarHeader = ({ children, style }: SidebarPartProps) => (
  <View style={[useShellInfo().slots?.header, style]}>{children}</View>
);

/** Under the places, below a hairline: it never scrolls. */
export const SidebarFooter = ({ children, style }: SidebarPartProps) => {
  const sheet = themed(useTheme());
  return (
    <View style={[useShellInfo().slots?.footer, style]}>
      <View style={sheet.rule} />
      {children}
    </View>
  );
};

/** The places, scrolling when there are more than fit. The mark behind the current one travels here. */
export const SidebarContent = ({ children, style }: SidebarPartProps) => {
  const sheet = themed(useTheme());
  const { nav, value, isOpen, slots } = useShellInfo();
  const { mode } = usePanel();
  const { list, marker, travelling, style: place } = useSidebarMarker(getMarkedRow(nav, value, mode !== 'full', isOpen), mode);
  return (
    <Scroll style={[styles.scroll, style]} contentContainerStyle={styles.scrollContent}>
      <MarkerContext.Provider value={marker}>
        <View ref={list} collapsable={false} style={styles.list}>
          {travelling ? <FeelView style={[styles.traveller, sheet.marker, slots?.marker, place]} /> : null}
          {children}
        </View>
      </MarkerContext.Provider>
    </Scroll>
  );
};

/** Rows, one under another. */
export const SidebarMenu = ({ children, style }: SidebarPartProps) => <View style={[styles.menu, style]}>{children}</View>;

/** A group's quiet line; with `onPress`, the button that folds it. */
export const SidebarGroupLabel = ({ children, id, open = true, onPress, controls }: SidebarGroupLabelProps) => {
  const { fade } = usePanel();
  const { slots } = useShellInfo();
  const fine = useFinePointer();
  const text = (
    <Text id={id} size="xs" weight="medium" color="textSecondary" numberOfLines={1} style={slots?.groupLabel}>
      {children}
    </Text>
  );
  if (!onPress) return <FeelView style={[styles.groupLabel, fade]}>{text}</FeelView>;
  return (
    <FeelView style={fade}>
      <Touchable
        role="button"
        aria-expanded={open}
        aria-controls={controls}
        onPress={onPress}
        hover={fine}
        focusRing="inset"
        style={[styles.groupLabelBox, styles.groupLabel]}
      >
        <FoldMark open={open} />
        {text}
      </Touchable>
    </FeelView>
  );
};

/**
 * Rows under one label. On the rail it's a hairline and the rows' icons, or with an `icon` of its own, that one icon and the rows
 * in a menu.
 */
export const SidebarGroup = ({ label, icon, collapsible = false, defaultOpen = true, children, style }: SidebarGroupProps) => {
  const sheet = themed(useTheme());
  const { nav, value, isOpen, setFold, slots } = useShellInfo();
  const { mode } = usePanel();
  const id = useId();
  const key = groupKey(label);
  const open = !collapsible || isOpen(key, defaultOpen);
  const rows = (
    <SubContext.Provider value={label !== undefined}>
      <SidebarMenu>{children}</SidebarMenu>
    </SubContext.Provider>
  );
  if (mode !== 'full') {
    const group = findTrail(nav, value)?.group;
    return (
      <View role="group" aria-label={label} style={[slots?.group, style]}>
        <View style={sheet.rule} />
        {icon && label ? (
          <RailMenu rowKey={key} label={label} icon={icon} marked={!!group && groupKey(group.label) === key}>
            {children}
          </RailMenu>
        ) : (
          rows
        )}
      </View>
    );
  }
  return (
    <View role="group" aria-labelledby={label ? `${id}-label` : undefined} style={[styles.groupGap, slots?.group, style]}>
      {label ? (
        <SidebarGroupLabel
          id={`${id}-label`}
          open={open}
          controls={`${id}-rows`}
          onPress={collapsible ? () => setFold(key, !open) : undefined}
        >
          {label}
        </SidebarGroupLabel>
      ) : null}
      {collapsible ? (
        <Fold open={open} id={`${id}-rows`}>
          {rows}
        </Fold>
      ) : (
        rows
      )}
    </View>
  );
};

/** Rows under another row. */
export const SidebarMenuSub = ({ children, style }: SidebarPartProps) => (
  <SubContext.Provider value={true}>
    <SidebarMenu style={style}>{children}</SidebarMenu>
  </SubContext.Provider>
);

/** One place. With a `SidebarMenuSub` inside it has rows of its own: pressing it goes there and opens them, its chevron only folds. */
export const SidebarMenuItem = ({ value, children, onPress, defaultOpen = false, ...item }: SidebarMenuItemProps) => {
  const shell = useShellInfo();
  const { mode, inner } = usePanel();
  const fine = useFinePointer();
  const id = useId();
  const onList = useContext(MarkerContext) !== null;
  const current = value === shell.value;
  const row = { ...item, rowKey: value, current };
  const go = onPress ?? (() => shell.select(value));
  if (!children) return <NavRow {...row} marked={current} onPress={go} />;

  const within = findTrail(shell.nav, shell.value)?.parent?.value === value;
  if (mode !== 'full' && onList) {
    return (
      <RailMenu {...row} marked={current || within}>
        <SidebarMenuItem {...item} value={value} onPress={onPress} />
        {children}
      </RailMenu>
    );
  }
  const open = shell.isOpen(value, defaultOpen);
  const fold = (next: boolean) => shell.setFold(value, next);
  return (
    <View>
      <View>
        <NavRow
          {...row}
          marked={current || (within && !open)}
          onPress={() => {
            fold(true);
            go();
          }}
          onForward={() => fold(true)}
          onBackward={() => fold(false)}
          folds
        />
        <View style={[styles.fold, placeOf(inner - 36)]}>
          <Touchable
            role="button"
            aria-label={item.label}
            aria-expanded={open}
            aria-controls={`${id}-rows`}
            hover={fine}
            onPress={() => fold(!open)}
            style={styles.foldButton}
          >
            <FoldMark open={open} />
          </Touchable>
        </View>
      </View>
      <Fold open={open} id={`${id}-rows`}>
        <View style={styles.subRows}>{children}</View>
      </Fold>
    </View>
  );
};

const InsetContext = createContext(false);

/** The view beside the navigation: the page's main landmark. The shell puts its children in one, and one inside that is only a box. */
export const SidebarInset = ({ children, style }: SidebarPartProps) => {
  const { main, mainId, side, slots, beside } = useShellInfo();
  const { insets } = useAppShellLayout();
  if (useContext(InsetContext)) return <View style={[styles.main, style]}>{children}</View>;
  // The column covers the notch on its own side.
  const room = {
    top: 0,
    bottom: 0,
    start: beside && side === 'start' ? 0 : insets.start,
    end: beside && side === 'end' ? 0 : insets.end,
  };
  return (
    <InsetContext.Provider value={true}>
      <View ref={main} role="main" id={mainId} tabIndex={-1} style={[styles.main, getInsetPadding(room), slots?.content, style]}>
        {children}
      </View>
    </InsetContext.Provider>
  );
};
