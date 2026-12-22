import { type PlatformOSType, StatusBar } from 'react-native';

import { PLATFORM } from '@/core/core.constants';
import type { Design } from '@/core/theme/theme.types';
import type { FieldDesign, PickerFieldProps, SheetDesign } from './sheet.types';

export const SHEET_PRESENTATION = {
  auto: 'auto',
  bottomSheet: 'bottomSheet',
  modal: 'modal',
} as const;

/** A field opens its picker in one of the sheet presentations, in a dropdown under the field, or inline: expanded under it. */
export const FIELD_PRESENTATION = {
  ...SHEET_PRESENTATION,
  dropdown: 'dropdown',
  inline: 'inline',
} as const;

export const SHEET_SNAP = {
  base: 'base',
  expanded: 'expanded',
  close: 'close',
} as const;

export const SHEET_ACTIONS = {
  header: 'header',
  footer: 'footer',
} as const;

export const TITLE_ALIGN = {
  center: 'center',
  start: 'start',
} as const;

/** iOS puts Cancel / Done beside a centered title; Material and the web put the title first and Cancel / OK at the bottom. */
export const SHEET_DESIGN: Record<Design, SheetDesign> = {
  brand: { actions: SHEET_ACTIONS.footer, titleAlign: TITLE_ALIGN.start, confirmLabel: 'done' },
  ios: { actions: SHEET_ACTIONS.header, titleAlign: TITLE_ALIGN.center, confirmLabel: 'done' },
  material: { actions: SHEET_ACTIONS.footer, titleAlign: TITLE_ALIGN.start, confirmLabel: 'ok' },
  web: { actions: SHEET_ACTIONS.footer, titleAlign: TITLE_ALIGN.start, confirmLabel: 'done' },
};

export const FIELD_LABEL = {
  above: 'above',
  floating: 'floating',
} as const;

export const FIELD_ARROW = {
  chevron: 'chevron',
  triangle: 'triangle',
} as const;

/** Material fields are outlined, with the label inside until there's a value and then on the border; web fields are compact, with a focus ring. */
export const FIELD_DESIGN: Record<Design, FieldDesign> = {
  brand: {
    label: FIELD_LABEL.above,
    arrow: FIELD_ARROW.chevron,
    minHeight: 44,
    outline: 'outline',
    hoverOutline: 'textSecondary',
    openBorderWidth: 1,
    focusRing: true,
  },
  ios: {
    label: FIELD_LABEL.above,
    arrow: FIELD_ARROW.chevron,
    minHeight: 48,
    outline: 'outline',
    hoverOutline: 'outline',
    openBorderWidth: 1,
    focusRing: false,
  },
  material: {
    label: FIELD_LABEL.floating,
    arrow: FIELD_ARROW.triangle,
    minHeight: 56,
    outline: 'textSecondary',
    hoverOutline: 'text',
    openBorderWidth: 2,
    focusRing: false,
  },
  web: {
    label: FIELD_LABEL.above,
    arrow: FIELD_ARROW.chevron,
    minHeight: 40,
    outline: 'outline',
    hoverOutline: 'textSecondary',
    openBorderWidth: 1,
    focusRing: true,
  },
};
/** How strong the label is at rest, before a mouse or the caret brings it up to full ink, and the halo around a focused field. */
export const LABEL_REST = 0.7;
export const HALO_STRENGTH = 0.16;
/** The focused edge, a little heavier than the resting one and drawn over it, so the text never shifts. */
export const FOCUS_EDGE = 1.5;
export const HALO_WIDTH = 4;
export const FOCUS_RING_WIDTH = 3;
/** How far a field's chevron dips under a mouse, in points. */
export const CHEVRON_DIP = 2;

/** Space either side of a floating label, cut out of the border behind it. */
export const FLOATING_LABEL_PADDING = 4;
/** A raised floating label shrinks from the body text size to this one. */
export const FLOATING_LABEL_RAISED_SIZE = 'xs';

export const DEFAULT_MAX_HEIGHT_RATIO = 0.9;
/** Room under a bottom sheet for the iOS home indicator, and a smaller margin elsewhere. */
export const IOS_BOTTOM_INSET = 24;
export const DEFAULT_BOTTOM_INSET = 12;

/** Downward movement before a drag is treated as a swipe-to-close rather than a tap. */
export const DRAG_START_DISTANCE = 6;
/** A click that comes this soon after a drag of the handle belongs to the drag, in ms. */
export const ANSWERED_MS = 60;
/** Released past this many px (or this fraction of the sheet, whichever is smaller) closes the sheet. */
export const DISMISS_DISTANCE = 140;
export const DISMISS_HEIGHT_RATIO = 0.3;
/** A flick faster than this (px/ms) closes the sheet regardless of distance. */
export const DISMISS_VELOCITY = 0.9;

/** Room kept above an expanded sheet for the status bar. */
export const EXPANDED_TOP_INSET: Partial<Record<PlatformOSType, number>> = {
  [PLATFORM.ios]: 54,
  [PLATFORM.android]: StatusBar.currentHeight ?? 24,
};
/** A flick faster than this (px/ms) snaps an expandable sheet up or down regardless of distance. */
export const EXPAND_FLICK_VELOCITY = 0.5;

/** The stop that's as tall as the content, in `snapPoints`. */
export const SNAP_CONTENT = 'content';
/** A released sheet goes to the stop nearest to where its speed would carry it in this long. */
export const SNAP_PROJECTION_MS = 250;
/** How much of the finger's movement a sheet follows as it leaves its last stop, as on iOS; less and less from there. */
export const SNAP_RESISTANCE = 0.55;
/** How dark the backdrop is at the lowest stop, against the highest. */
export const LOWEST_DIM = 0.5;

/** Wheel distance (px) that expands, collapses or closes the sheet. */
export const WHEEL_THRESHOLD = 40;
/** A wheel gesture (and trackpad momentum) counts as over after this long without events. */
export const WHEEL_IDLE_MS = 180;
export const SCROLLABLE_OVERFLOW = ['auto', 'scroll'];

/** The handle under a mouse and under a finger, and how strong it is with neither. */
export const HANDLE_FEEL = { lift: 0.2, give: 0.1 } as const;
export const HANDLE_REST = 0.75;

export const SHEET_MAX_WIDTH = 640;
/** Space kept around the dialog on wide web windows. */
export const DIALOG_MARGIN = 24;
/** The dialog rises this far while fading in, instead of sliding up from the bottom edge. */
export const DIALOG_RISE = 24;

export const DROPDOWN_MAX_HEIGHT = 320;
export const DROPDOWN_PADDING = 6;
/** How far a dropdown comes down from its field as it opens. */
export const DROPDOWN_DROP = 8;
/** Space between the field and the dropdown. */
export const DROPDOWN_GAP = 6;
/** Space kept between the dropdown and the window edge. */
export const DROPDOWN_EDGE_MARGIN = 8;
/** A picker in a dropdown is at least this wide, so a calendar keeps its tap targets under a narrow field. */
export const PICKER_DROPDOWN_MIN_WIDTH = 320;
/** A picker dropdown's assumed height until its content is measured: about a calendar with its Done row. */
export const PICKER_DROPDOWN_MAX_HEIGHT = 440;

export const BUTTON_HIT_SLOP = 10;

export const DISABLED_TRIGGER_OPACITY = 0.5;
export const REQUIRED_MARK = ' *';
/** A field's value props, which it keeps instead of passing them to its sheet. */
export const FIELD_VALUE_KEYS = ['value', 'defaultValue', 'onValueChange'] as const;

/** The `PickerField` props a `*PickerField` keeps for itself; the rest go to its sheet. `theme` and `styles` go to both. */
export const FIELD_PROP_KEYS = [
  'label',
  'placeholder',
  'displayValue',
  'disabled',
  'clearable',
  'onClear',
  'renderTrigger',
  'renderChevron',
  'open',
  'defaultOpen',
  'onOpenChange',
  'presentation',
  'error',
  'helperText',
  'required',
  'style',
  'testID',
] as const satisfies ReadonlyArray<keyof PickerFieldProps>;
