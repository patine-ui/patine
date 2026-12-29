import { BUTTON_VARIANT } from '@/actions/button/button.constants';
import { getButtonColors } from '@/actions/button/button.utils';
import { TOGGLE_LOOK } from '@/actions/button/toggle.constants';
import { CHAT_LOOK } from '@/ai/chat/chat.constants';
import { BADGE_VARIANT } from '@/display/badge/badge.constants';
import { getBadgeColors } from '@/display/badge/badge.utils';
import { CARD_LOOK } from '@/display/card/card.constants';
import { getPillColors } from '@/display/pill/pill.utils';
import { ALERT_VARIANT } from '@/feedback/alert/alert.constants';
import { getAlertAccent } from '@/feedback/alert/alert.utils';
import { CHECKBOX_LOOK } from '@/inputs/checkbox/checkbox.constants';
import { themed as checkboxStyles } from '@/inputs/checkbox/checkbox.styles';
import { RADIO_LOOK } from '@/inputs/radio/radio.constants';
import { themed as radioStyles } from '@/inputs/radio/radio.styles';
import { themed as segmentedStyles } from '@/inputs/segmented/segmented.styles';
import { themed as sliderStyles } from '@/inputs/slider/slider.styles';
import { themed as switchStyles } from '@/inputs/switch/switch.styles';
import { themed as pageStyles } from '@/navigation/pagination/pagination.styles';
import { STEP_STATUS, STEPS_LOOK } from '@/navigation/steps/steps.constants';
import { getStepColors } from '@/navigation/steps/steps.utils';
import { TABBAR_LOOK } from '@/navigation/tabbar/tabbar.constants';
import { themed as tabsStyles } from '@/navigation/tabs/tabs.styles';
import { TOOLTIP_LOOK } from '@/overlays/tooltip/tooltip.constants';
import type { DayState } from '@/pickers/calendar/calendar.types';
import { getDayTextColor } from '@/pickers/calendar/calendar.utils';
import { DEFAULT_FADE_TO, WHEEL_VARIANT } from '@/pickers/wheel/wheel.constants';
import { getRowFrames } from '@/pickers/wheel/wheel.utils';
import { darkTheme, lightTheme } from './theme.constants';
import type { Theme } from './theme.types';
import { createTheme } from './theme.utils';

/** WCAG 2.2 AA: 1.4.3 for text, 1.4.11 for what shows where a control is and what state it's in. */
const TEXT = 4.5;
const CONTROL = 3;

type Rgba = [number, number, number, number];
type Pair = [name: string, color: string, on: string, min: number];

const parse = (color: string): Rgba => {
  if (color === 'transparent') return [0, 0, 0, 0];
  if (color.startsWith('#')) {
    const at = (i: number) => Number.parseInt(color.slice(i, i + 2), 16);
    return [at(1), at(3), at(5), color.length > 7 ? at(7) / 255 : 1];
  }
  const [r = 0, g = 0, b = 0, a = 1] = (color.match(/[\d.]+/g) ?? []).map(Number);
  return [r, g, b, a];
};

/** `color` painted over an opaque `under`. */
const paint = (color: string, under: string, opacity = 1) => {
  const [top, bottom] = [parse(color), parse(under)];
  const alpha = top[3] * opacity;
  return `rgb(${[0, 1, 2].map((i) => (top[i] as number) * alpha + (bottom[i] as number) * (1 - alpha)).join(',')})`;
};

const luminance = (color: string) => {
  const [r, g, b] = parse(color).map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)) as Rgba;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (color: string, on: string) => {
  const [a, b] = [luminance(paint(color, on)), luminance(on)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

const DAY = { outside: false, today: false, disabled: false, selected: false } as DayState;

/** The colours the look really draws, from the same maps and functions its components read. */
const pairsOf = (theme: Theme): Pair[] => {
  const { colors } = theme;
  const page = colors.background;
  const card = colors[CARD_LOOK.fill];
  const toggle = TOGGLE_LOOK;
  const chat = CHAT_LOOK;
  const tooltip = TOOLTIP_LOOK;
  const tabBar = TABBAR_LOOK;
  const track = switchStyles(theme).track;
  const nextRow = getRowFrames({
    dataIndex: 0,
    itemHeight: 40,
    visibleItems: 5,
    variant: WHEEL_VARIANT.threeD,
    rotation: 20,
    fadeTo: DEFAULT_FADE_TO,
  });
  const nextOpacity = nextRow.opacity[nextRow.inputRange.indexOf(40)] as number;
  return [
    ...[page, colors.surface, colors.sheet].flatMap((on): Pair[] => [
      ['text', colors.text, on, TEXT],
      ['secondary text', colors.textSecondary, on, TEXT],
      ['primary text', colors.primary, on, TEXT],
      ['error text', colors.danger, on, TEXT],
      ...Object.values(ALERT_VARIANT).map((v): Pair => [`${v} alert title`, getAlertAccent(colors, v), on, TEXT]),
      ['checkbox', colors[CHECKBOX_LOOK.offColor], on, CONTROL],
      ['field outline', colors.outline, on, CONTROL],
      ['switch, off', track.backgroundColor, on, CONTROL],
      ['switch, on', colors.primary, on, CONTROL],
      ['sheet handle', colors.handle, on, CONTROL],
      ['rating star', colors.rating, on, CONTROL],
      ['empty rating star', colors.outline, on, CONTROL],
    ]),
    ['radio', colors[RADIO_LOOK.offColor], page, CONTROL],
    ['search outline', colors.outline, page, CONTROL],
    ...Object.values(BUTTON_VARIANT).map((v): Pair => {
      const look = getButtonColors(colors, v);
      return [`${v} button`, look.text, paint(look.background, page), TEXT];
    }),
    ...Object.values(BADGE_VARIANT).flatMap((v) => {
      const look = getBadgeColors(colors, v);
      return [page, card].map((on): Pair => [`${v} badge`, look.text, paint(look.background, on), TEXT]);
    }),
    ['pressed toggle', colors[toggle.onText], paint(colors[toggle.onFill], page), TEXT],
    ['toggle', colors[toggle.offText], page, TEXT],
    ['sent message', chat.mine === 'primary' ? colors.onPrimary : colors.text, paint(colors[chat.mine], page), TEXT],
    ['tooltip', colors[tooltip.foreground], colors[tooltip.background], TEXT],
    ['selected tab', colors[tabBar.selectedColor], colors[tabBar.background], TEXT],
    ['other tabs', colors.textSecondary, colors[tabBar.background], TEXT],
    ['day of the next month', getDayTextColor({ ...DAY, outside: true }, colors), page, TEXT],
    ['today', getDayTextColor({ ...DAY, today: true }, colors), page, TEXT],
    ['chosen day', getDayTextColor({ ...DAY, selected: true }, colors), colors.primary, TEXT],
    ['wheel row beside the centre', paint(colors.textSecondary, page, nextOpacity), page, TEXT],
    ['text over media', colors.onMedia, paint(colors.scrim, '#767676'), TEXT],
  ];
};

/** What's written or drawn in the primary color or on it, which has to read whatever primary the app picks. */
const primaryPairsOf = (theme: Theme): Pair[] => {
  const { colors } = theme;
  const checkbox = checkboxStyles(theme);
  const radio = radioStyles(theme);
  const slider = sliderStyles(theme);
  const track = switchStyles(theme);
  const paging = pageStyles(theme);
  const button = getButtonColors(colors, BUTTON_VARIANT.default);
  const badge = getBadgeColors(colors, BADGE_VARIANT.default);
  return [
    ['button', button.text, button.background, TEXT],
    ['chosen chip', segmentedStyles(theme).labelOn.color, segmentedStyles(theme).chipOn.backgroundColor, TEXT],
    ['chosen chip edge', segmentedStyles(theme).chipOn.borderColor, colors.background, CONTROL],
    ['badge', badge.text, badge.background, TEXT],
    ['checkbox mark', checkbox.check.borderColor, checkbox.fill.backgroundColor, CONTROL],
    ['checkbox dash', checkbox.dash.backgroundColor, checkbox.fill.backgroundColor, CONTROL],
    ['radio dot', radio.dot.backgroundColor, radio.fill.backgroundColor, CONTROL],
    ['switch thumb, on', track.thumbOn.backgroundColor, track.on.backgroundColor, CONTROL],
    ['switch spinner, on', colors.primary, track.thumbOn.backgroundColor, CONTROL],
    ['slider mark', slider.markOn.backgroundColor, slider.fill.backgroundColor, CONTROL],
    ['slider value label', colors.background, slider.valueLabel.backgroundColor, TEXT],
    ['chosen day', getDayTextColor({ ...DAY, selected: true }, colors), colors.primary, TEXT],
    ...[colors.background, colors.surface, colors.sheet].flatMap((page): Pair[] => {
      const tinted = paint(colors.primaryMuted, page);
      const pill = getPillColors(colors, 'secondary', true);
      const pressed = colors[TOGGLE_LOOK.onText];
      return [
        ...Object.values(STEP_STATUS).map((status): Pair => {
          const step = getStepColors(colors, STEPS_LOOK, status);
          return [`${status} step`, step.ink, step.fill, TEXT];
        }),
        ['link, field action or check', colors.primaryText, page, TEXT],
        ['today', getDayTextColor({ ...DAY, today: true }, colors), page, TEXT],
        ['tab underline', tabsStyles(theme).underline.backgroundColor, page, CONTROL],
        ['tab label', tabsStyles(theme).underlineActive.color, page, TEXT],
        ['progress label', colors.textSecondary, page, TEXT],
        ['stepper', colors.text, page, TEXT],
        ['toggle', pressed, paint(colors[TOGGLE_LOOK.onFill], page), TEXT],
        ['pill', pill.text, paint(pill.background, page), TEXT],
        ['select chip or avatar initials', colors.primaryText, tinted, TEXT],
        ['tab bar item', colors[TABBAR_LOOK.selectedColor], paint(colors[TABBAR_LOOK.marker], page), TEXT],
        ['current page', paging.current.color, paint(paging.marker.backgroundColor, page), TEXT],
      ];
    }),
  ];
};

const failuresOf = (pairs: Pair[]) =>
  pairs
    .map(([name, color, on, min]) => ({
      name,
      ratio: contrast(color, on),
      min,
    }))
    .filter(({ ratio, min }) => ratio < min)
    .map(({ name, ratio, min }) => `${name}: ${ratio.toFixed(2)} of ${min}`);

describe('contrast', () => {
  const lime = { colors: { primary: '#C4F82A' } };
  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
    ['light with a lime primary', createTheme(lime)],
    ['light with a lime primary and its own tint', createTheme({ colors: { ...lime.colors, primaryMuted: '#C4F82A33' } })],
    ['dark with a lime primary', createTheme(lime, darkTheme)],
  ])('a selected pill reads in %s', (_scheme, { colors }) => {
    const look = getPillColors(colors, 'secondary', true);
    for (const on of [colors.background, colors.surface, colors.sheet])
      expect(contrast(look.text, paint(look.background, on))).toBeGreaterThanOrEqual(TEXT);
  });

  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ])('in %s is AA', (_scheme, theme) => {
    expect(failuresOf(pairsOf(theme))).toEqual([]);
  });

  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
    ...['#C4F82A', '#3B82F6', '#1E1B4B'].flatMap((primary): [string, Theme][] => [
      [`light with ${primary}`, createTheme({ colors: { primary } })],
      [`dark with ${primary}`, createTheme({ colors: { primary } }, darkTheme)],
    ]),
  ])('what is in or on the primary color reads in %s', (_scheme, theme) => {
    expect(failuresOf(primaryPairsOf(theme))).toEqual([]);
  });
});
