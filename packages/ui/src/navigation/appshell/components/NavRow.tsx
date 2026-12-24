import { useCallback, useContext, useState } from 'react';
import type { HostInstance, KeyDownEvent } from 'react-native';

import { KEY } from '@/core/a11y/a11y.constants';
import { currentProps } from '@/core/a11y/a11y.utils';
import { ROW_FEEL } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { cs } from '@/core/core.styles';
import { useFinePointer } from '@/core/hooks/useFinePointer';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import { useDirection, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { extentOf } from '@/core/utils/style.utils';
import { APPSHELL_LOOK } from '@/navigation/appshell/appshell.constants';
import { styles, themed } from '@/navigation/appshell/appshell.styles';
import type { NavRowProps } from '@/navigation/appshell/appshell.types';
import { getRowName } from '@/navigation/appshell/appshell.utils';
import { MarkerContext, SubContext, usePanel, useShellInfo } from '@/navigation/appshell/hooks/useAppShell';
import { formatBadge } from '@/navigation/tabbar/tabbar.utils';
import { RailTip } from './RailTip';

/** One place: its icon, its label, and what it has at the end. On the rail the icon stays put and the rest is gone. */
export const NavRow = ({
  rowKey,
  label,
  icon,
  badge: badgeProp,
  count,
  marked,
  current,
  disabled,
  href,
  external,
  onPress,
  onForward,
  onBackward,
  folds,
  ...popover
}: NavRowProps) => {
  const theme = useTheme();
  const sheet = themed(theme);
  const words = useLabels();
  const rtl = useDirection() === 'rtl';
  const fine = useFinePointer();
  const panel = usePanel();
  const { slots } = useShellInfo();
  const marker = useContext(MarkerContext);
  const sub = useContext(SubContext);
  const [hovered, setHovered] = useState(false);
  const register = marker?.register;
  const ref = useCallback((node: HostInstance | null) => register?.(rowKey, node), [register, rowKey]);

  const look = APPSHELL_LOOK.row[panel.density];
  const lit = marked || (hovered && fine);
  const ink = disabled ? 'textDisabled' : lit ? 'text' : 'textSecondary';
  const weight = marked ? 'semibold' : 'medium';
  const tint = theme.colors[marked ? 'primaryText' : ink];
  const badge = formatBadge(badgeProp);
  const drawn = typeof icon === 'function' ? icon({ selected: marked, color: tint, size: look.icon }) : icon;
  const named = panel.mode === 'named';
  const image = icon ? (
    <View style={[styles.center, sheet[`${panel.density}Icon`]]}>
      <ContentColor color={tint}>{drawn}</ContentColor>
    </View>
  ) : null;
  const corner =
    badge === null || panel.mode === 'full' ? null : (
      <View
        aria-hidden
        style={[styles.badgeDot, named ? styles.cornerNamed : styles.cornerRail, sheet.badge, sheet.corner, slots?.badge]}
      />
    );
  const onKeyDown = (e: KeyDownEvent) => {
    const { key } = e.nativeEvent;
    const go = key === (rtl ? KEY.left : KEY.right) ? onForward : key === (rtl ? KEY.right : KEY.left) ? onBackward : undefined;
    if (!go) return;
    e.preventDefault();
    e.stopPropagation();
    go();
  };

  return (
    <View ref={ref} collapsable={false}>
      {marked && (!marker || marker.restsAt === rowKey) ? <View style={[cs.fill, sheet.marker, slots?.marker]} /> : null}
      <RailTip label={label} count={count}>
        <Touchable
          role="button"
          aria-label={getRowName(label, count, badge, words.badge.dot)}
          {...currentProps(current, 'page')}
          {...popover}
          disabled={disabled}
          href={href}
          external={external}
          onPress={onPress}
          onKeyDown={onForward || onBackward ? onKeyDown : undefined}
          onHoverIn={() => setHovered(true)}
          onHoverOut={() => setHovered(false)}
          hover={fine && !marked}
          pressFeel={ROW_FEEL}
          focusRing="inset"
          style={[named ? styles.rowNamed : sheet[`${panel.density}${sub ? 'Sub' : 'Row'}`], sheet.row, slots?.row]}
        >
          {named ? (
            <>
              {image}
              <Text weight={weight} color={ink} numberOfLines={1} style={[styles.nameText, slots?.rowLabel]}>
                {label}
              </Text>
            </>
          ) : (
            <View style={[styles.rowInner, extentOf('width', panel.inner)]}>
              {image}
              <FeelView style={[styles.rowText, folds && styles.rowFolds, panel.fade]}>
                <Text
                  size={look.text}
                  weight={weight}
                  color={ink}
                  numberOfLines={1}
                  style={[styles.rowLabel, sub && panel.density === 'drawer' && styles.subText, slots?.rowLabel]}
                >
                  {label}
                </Text>
                {count === undefined ? null : (
                  <Text
                    weight="medium"
                    font="numeric"
                    color={disabled ? 'textDisabled' : 'textSecondary'}
                    style={[styles.count, slots?.count]}
                  >
                    {count}
                  </Text>
                )}
                {badge === null ? null : badge === '' ? (
                  <View style={[styles.badgeDot, sheet.badge, slots?.badge]} />
                ) : (
                  <View style={[styles.badge, sheet.badge, slots?.badge]}>
                    <Text size="xs" weight="bold" font="numeric" style={[styles.badgeText, sheet.badgeText]}>
                      {badge}
                    </Text>
                  </View>
                )}
              </FeelView>
            </View>
          )}
          {corner}
        </Touchable>
      </RailTip>
    </View>
  );
};
