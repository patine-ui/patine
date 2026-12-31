import { View } from 'react-native';

import type { ThemeColor } from 'patine-ui';
import {
  Accordion,
  ActionSheet,
  Alert,
  AlertDialog,
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Card,
  Carousel,
  Checkbox,
  ChipGroup,
  ColorPicker,
  ColorPickerField,
  CountryPicker,
  DatePicker,
  DatePickerField,
  DatePickerSheet,
  DateTimePicker,
  DateTimePickerField,
  DateWheelPicker,
  Dialog,
  DropdownMenu,
  DurationPicker,
  DurationPickerField,
  EmojiPicker,
  EmojiPickerField,
  EmptyState,
  ExpandableCalendar,
  Header,
  Image,
  InputOTP,
  LanguagePicker,
  List,
  ListItem,
  MessageBubble,
  MonthPicker,
  MonthPickerField,
  MultiWheelPicker,
  PhoneField,
  Progress,
  ProgressCircle,
  QRCode,
  RadioGroup,
  Rating,
  SegmentedControl,
  Select,
  SelectList,
  Separator,
  SignaturePad,
  Skeleton,
  Slider,
  Spinner,
  Stack,
  Steps,
  Switch,
  Tabs,
  TagInput,
  TextArea,
  TextField,
  TimePicker,
  TimePickerField,
  TimeRangePicker,
  TimeRangePickerField,
  TimeZonePicker,
  Tooltip,
  Text as UIText,
  WeekStrip,
  WheelPicker,
  WheelPickerField,
} from 'patine-ui';

import type { IconName } from '@patine-ui/icons';
import { Icon } from '@patine-ui/icons';
import { styles } from './catalog.styles';
import type { PlaygroundConfig, PlaygroundKey, PlaygroundSelection } from './catalog.types';
import { CollapsibleDemo } from './components/CollapsibleDemo';
import { DropdownMenuTrigger } from './components/DropdownMenuTrigger';
import { ImageViewerDemo } from './components/ImageViewerDemo';
import { ModalDemo } from './components/ModalDemo';
import { PhotoCropDemo } from './components/PhotoCropDemo';
import { PhotoFieldDemo } from './components/PhotoFieldDemo';
import { PopoverDemo } from './components/PopoverDemo';
import { SignInCenteredDemo } from './components/SignInCenteredDemo';
import { SortableDemo } from './components/SortableDemo';
import { SwipeableDemo } from './components/SwipeableDemo';
import { ToastDemo } from './components/ToastDemo';
import { EXTRA_PLAYGROUNDS } from './extraPlaygrounds';

const PRESENTATION = { prop: 'presentation', options: ['auto', 'dropdown', 'bottomSheet', 'modal', 'inline'] } as const;
const CLEARABLE = { prop: 'clearable', options: [false, true] } as const;
const REQUIRED = { prop: 'required', options: [false, true] } as const;
const ERROR = { prop: 'error', options: ['none', 'This field is required'], unset: 'none' } as const;
const DISABLED = { prop: 'disabled', options: [false, true] } as const;
/** An icon for a node-valued prop, shown as `code` in the generated code. */
const icon = (name: IconName, color?: ThemeColor) => ({
  live: <Icon name={name} size="sm" color={color} />,
  code: `<Icon name="${name}"${color ? ` color="${color}"` : ''} />`,
});
const PHOTO = 'https://patine.dev/people/sofia.webp';

const SLIDES = [
  { photo: 'castle', title: 'Castles and lakes', alt: 'A castle at the end of a long path' },
  { photo: 'snow-mountains', title: 'Winter in the north', alt: 'Snowy mountains at dusk' },
  { photo: 'fjord-cabins', title: 'Fjord cabins', alt: 'Red cabins by a fjord' },
  { photo: 'forest-road', title: 'Forest weekends', alt: 'A road through a forest' },
];

const toOptions = (labels: string[]) =>
  labels.map((label) => ({
    label,
    value: label,
  }));
const twoDigits = (length: number) =>
  Array.from({ length }, (_, i) => ({
    label: String(i).padStart(2, '0'),
    value: i,
  }));

const dateValue = ({ mode }: PlaygroundSelection) =>
  mode === 'range' ? { start: null, end: null } : mode === 'multiple' || mode === 'ranges' ? [] : null;

/** The prop playgrounds of every component page; the docs and the example app render the same ones. */
export const PLAYGROUNDS: Record<PlaygroundKey, PlaygroundConfig> = {
  ...EXTRA_PLAYGROUNDS,
  text: {
    name: 'Text',
    component: UIText,
    props: { style: { alignSelf: 'stretch' } },
    children: 'The ferry leaves at noon. Whoever misses it has the whole island, a warm wall and three hours for lunch.',
    controls: [
      { prop: 'variant', options: ['none', 'lead', 'caption', 'overline', 'quote', 'code'], unset: 'none' },
      { prop: 'size', options: ['auto', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', 'display', 'hero'], unset: 'auto' },
      { prop: 'weight', options: ['auto', 'regular', 'medium', 'semibold', 'bold'], unset: 'auto' },
      { prop: 'font', options: ['auto', 'body', 'heading', 'numeric', 'mono'], unset: 'auto' },
      { prop: 'color', options: ['auto', 'text', 'textSecondary', 'primaryText', 'success', 'warning', 'danger'], unset: 'auto' },
      { prop: 'leading', options: ['auto', 'tight', 'normal', 'relaxed'], unset: 'auto' },
      { prop: 'tracking', options: ['auto', 'tight', 'normal', 'wide', 'wider'], unset: 'auto' },
      { prop: 'align', options: ['start', 'center', 'end'] },
      { prop: 'transform', options: ['none', 'uppercase', 'lowercase', 'capitalize'], unset: 'none' },
      { prop: 'wrap', options: ['auto', 'balance', 'pretty'], unset: 'auto' },
      { prop: 'numberOfLines', options: ['all', 1, 2], unset: 'all' },
      { prop: 'highlight', options: [false, true, 'success', 'warning', 'danger'] },
      { prop: 'italic', options: ['auto', true, false], unset: 'auto' },
      { prop: 'underline', options: [false, true] },
      { prop: 'strikethrough', options: [false, true] },
      { prop: 'selectable', options: [false, true] },
    ],
  },
  stack: {
    name: 'Stack',
    component: Stack,
    children: [1, 2, 3].map((n) => <Skeleton key={n} width={64} height={64} radius="md" />),
    controls: [
      { prop: 'direction', options: ['column', 'row'] },
      { prop: 'gap', options: ['md', 'xs', 'sm', 'lg', 'xl'], default: null },
      { prop: 'align', options: ['stretch', 'flex-start', 'center', 'flex-end'], unset: 'stretch' },
    ],
  },
  separator: {
    name: 'Separator',
    component: Separator,
    props: { style: { alignSelf: 'stretch', minHeight: 1, minWidth: 1 } },
    controls: [{ prop: 'orientation', options: ['horizontal', 'vertical'] }],
  },
  button: {
    name: 'Button',
    component: Button,
    // words alone: the basic button, and the icon is one of the things to try
    // A button with nothing to do stands still, with no hover and no press.
    props: { onPress: () => {} },
    code: 'onPress={save}',
    children: 'Save changes',
    controls: [
      { prop: 'variant', options: ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] },
      { prop: 'size', options: ['default', 'sm', 'lg'] },
      {
        prop: 'startIcon',
        options: ['none', 'save', 'mail'],
        unset: 'none',
        values: { save: icon('save'), mail: icon('mail') },
      },
      { prop: 'endIcon', options: ['none', 'next'], unset: 'none', values: { next: icon('arrowRight') } },
      { prop: 'loading', options: [false, true] },
      { prop: 'feedback', options: ['press', 'select', 'send', 'success', false] },
      { prop: 'status', options: ['none', 'idle', 'pending', 'success', 'error'], unset: 'none' },
      {
        prop: 'statusLabels',
        options: ['none', 'set'],
        unset: 'none',
        values: {
          set: {
            live: { pending: 'Saving', success: 'Saved', error: 'Try again' },
            code: "{{ pending: 'Saving', success: 'Saved', error: 'Try again' }}",
          },
        },
      },
      {
        prop: 'href',
        options: ['none', 'set'],
        unset: 'none',
        values: { set: { live: 'https://patine.dev', code: '"https://patine.dev"' } },
      },
      {
        prop: 'styles',
        options: ['none', 'label'],
        unset: 'none',
        values: {
          label: {
            live: { label: { letterSpacing: 1, textTransform: 'uppercase' } },
            code: "{{ label: { letterSpacing: 1, textTransform: 'uppercase' } }}",
          },
        },
      },
      DISABLED,
    ],
  },
  checkbox: {
    name: 'Checkbox',
    component: Checkbox,
    props: { label: 'Email me about new releases' },
    code: 'label="Email me about new releases"',
    controls: [
      {
        prop: 'description',
        options: ['none', 'About once a month. Unsubscribe anytime.'],
        unset: 'none',
        initial: 'About once a month. Unsubscribe anytime.',
      },
      { prop: 'checked', options: ['uncontrolled', true, false, 'mixed'], unset: 'uncontrolled' },
      { prop: 'defaultChecked', options: [false, true] },
      { prop: 'controlPosition', options: ['start', 'end'] },
      DISABLED,
    ],
  },
  switch: {
    name: 'Switch',
    component: Switch,
    props: { label: 'Push notifications' },
    code: 'label="Push notifications"',
    controls: [
      {
        prop: 'description',
        options: ['none', 'Replies, mentions and new followers'],
        unset: 'none',
        initial: 'Replies, mentions and new followers',
      },
      { prop: 'defaultChecked', options: [false, true], initial: true },
      { prop: 'controlPosition', options: ['end', 'start'] },
      { prop: 'loading', options: [false, true] },
      DISABLED,
    ],
  },
  radioGroup: {
    name: 'RadioGroup',
    component: RadioGroup,
    props: {
      defaultValue: 'express',
      label: 'Delivery',
      options: [
        { value: 'standard', label: 'Standard', description: '4–6 working days · Free' },
        { value: 'express', label: 'Express', description: '1–2 working days · $9.90' },
        { value: 'pickup', label: 'Store pickup', description: 'Ready tomorrow · Free' },
        { value: 'drone', label: 'Drone', description: 'Not available in your area', disabled: true },
      ],
    },
    code: 'options={deliveryOptions} defaultValue="express" label="Delivery"',
    controls: [
      { prop: 'variant', options: ['default', 'card'] },
      { prop: 'orientation', options: ['vertical', 'horizontal'] },
      { prop: 'error', options: ['none', 'Choose how to get your order'], unset: 'none' },
      { prop: 'required', options: [false, true] },
      DISABLED,
    ],
  },
  card: {
    name: 'Card',
    component: Card,
    props: {
      style: { width: 320, maxWidth: '100%' },
      title: 'Pro plan',
      description: 'Charts, scheduler and data grid.',
      action: <Badge>Popular</Badge>,
      footer: <Button onPress={() => {}}>Upgrade</Button>,
    },
    code: 'title="Pro plan" description="Charts, scheduler and data grid." action={<Badge>Popular</Badge>} footer={<Button>Upgrade</Button>}',
    children: [
      <UIText key="price" size="2xl" weight="semibold">
        $199
      </UIText>,
      <UIText key="terms" color="textSecondary">
        One-time payment, a year of updates
      </UIText>,
    ],
    controls: [
      { prop: 'shadow', options: ['auto', 'none', 'xs', 'sm', 'md', 'lg', 'xl'], unset: 'auto' },
      { prop: 'onPress', options: ['none', 'set'], unset: 'none', values: { set: { live: () => {}, code: 'openPlan' } } },
      { prop: 'interactive', options: ['auto', true, false], unset: 'auto' },
      { prop: 'bloom', options: [false, true] },
      DISABLED,
    ],
  },
  avatar: {
    name: 'Avatar',
    component: Avatar,
    controls: [
      { prop: 'name', options: ['Sofia Rossi', 'Daniel', 'Ana Lucía Pérez'], default: null },
      {
        prop: 'src',
        options: ['none', 'photo', 'broken'],
        unset: 'none',
        values: {
          photo: { live: PHOTO, code: 'user.photoUrl' },
          broken: { live: 'https://invalid.example/404.png', code: "'https://invalid.example/404.png'" },
        },
      },
      { prop: 'size', options: ['md', 'sm', 'lg', 72] },
      { prop: 'shape', options: ['circle', 'square'] },
      { prop: 'status', options: ['none', 'online', 'away', 'busy', 'offline'], unset: 'none' },
    ],
  },
  badge: {
    name: 'Badge',
    component: Badge,
    children: 'In stock',
    controls: [
      { prop: 'variant', options: ['default', 'secondary', 'outline', 'success', 'warning', 'destructive'] },
      { prop: 'startIcon', options: ['none', 'check'], unset: 'none', values: { check: icon('check') } },
    ],
  },
  alert: {
    name: 'Alert',
    component: Alert,
    props: {
      style: { width: 360, maxWidth: '100%' },
      title: 'Payment failed',
      description: 'Your card was declined. Update it to keep your Pro plan.',
    },
    code: 'title="Payment failed" description="Your card was declined. Update it to keep your Pro plan."',
    controls: [
      { prop: 'variant', options: ['default', 'destructive', 'success', 'warning'] },
      {
        prop: 'icon',
        options: ['none', 'card', 'info'],
        unset: 'none',
        values: { card: icon('card'), info: icon('info') },
      },
      { prop: 'live', options: ['auto', true, false], unset: 'auto' },
      { prop: 'open', options: [true, false], default: true },
    ],
  },
  list: {
    name: 'List',
    component: List,
    props: { style: { marginHorizontal: 0, width: 360, maxWidth: '100%' } },
    children: [
      <ListItem
        key="notifications"
        title="Notifications"
        leading={<Icon name="bell" />}
        trailing={<Switch aria-label="Notifications" defaultChecked />}
      />,
      <ListItem key="language" title="Language" leading={<Icon name="globe" />} value="English" onPress={() => {}} />,
      <ListItem key="storage" title="Storage" description="2.4 GB of 5 GB used" leading={<Icon name="database" />} onPress={() => {}} />,
      <ListItem key="beta" title="Beta features" leading={<Icon name="sparkles" />} trailing={<Badge variant="secondary">New</Badge>} />,
      <ListItem key="sign-out" title="Sign out" destructive showChevron={false} onPress={() => {}} />,
    ],
    controls: [
      { prop: 'title', options: ['General', 'none'], unset: 'none', default: null },
      {
        prop: 'footer',
        options: ['none', 'Changes apply on every device.'],
        unset: 'none',
        initial: 'Changes apply on every device.',
        default: null,
      },
    ],
  },
  header: {
    name: 'Header',
    component: Header,
    props: { style: { width: 360, maxWidth: '100%' } },
    controls: [
      { prop: 'title', options: ['Settings', 'Ana Ribeiro'], default: null },
      { prop: 'subtitle', options: ['none', 'Last seen 5 min ago'], unset: 'none' },
      { prop: 'onBack', options: ['set', 'none'], unset: 'none', default: null, values: { set: { live: () => {}, code: 'goBack' } } },
      { prop: 'backLabel', options: ['Back', 'Inbox'] },
      {
        prop: 'actions',
        options: ['none', 'edit'],
        unset: 'none',
        values: {
          edit: {
            live: (
              <Button size="sm" variant="ghost" onPress={() => {}}>
                Edit
              </Button>
            ),
            code: '<Button size="sm" variant="ghost">Edit</Button>',
          },
        },
      },
      { prop: 'size', options: ['default', 'large'] },
    ],
  },
  progress: {
    name: 'Progress',
    component: Progress,
    props: { label: 'Uploading 5 photos', style: { width: 280, maxWidth: '100%' } },
    code: 'label="Uploading 5 photos"',
    controls: [
      { prop: 'value', options: ['indeterminate', 0, 25, 60, 100], unset: 'indeterminate', default: null, initial: 60 },
      { prop: 'showValue', options: [false, true], initial: true },
      { prop: 'status', options: ['none', 'pending', 'success', 'error'], unset: 'none' },
      { prop: 'showCompletion', options: [false, true] },
      { prop: 'max', options: [100, 200], default: 100 },
      { prop: 'height', options: ['auto', 4, 8, 12], unset: 'auto' },
    ],
  },
  progressCircle: {
    name: 'ProgressCircle',
    component: ProgressCircle,
    props: { 'aria-label': 'Storage used' },
    code: 'aria-label="Storage used"',
    controls: [
      { prop: 'value', options: ['indeterminate', 0, 25, 60, 100], unset: 'indeterminate', default: null, initial: 60 },
      { prop: 'showValue', options: [false, true], initial: true },
      { prop: 'status', options: ['none', 'pending', 'success', 'error'], unset: 'none' },
      { prop: 'showCompletion', options: [false, true] },
      { prop: 'size', options: [24, 48, 96], default: 48, initial: 96 },
      { prop: 'thickness', options: ['auto', 3, 6, 12], unset: 'auto' },
      { prop: 'color', options: ['primary', 'success', 'warning', 'danger'] },
    ],
  },
  spinner: {
    name: 'Spinner',
    component: Spinner,
    controls: [
      { prop: 'size', options: ['small', 'large', 64], default: 'small' },
      { prop: 'animating', options: [true, false], default: true },
      { prop: 'hidesWhenStopped', options: [true, false], default: true },
      { prop: 'color', options: ['primary', 'textSecondary', 'success', 'danger'], default: 'primary' },
      { prop: 'delay', options: [0, 300], default: 0 },
      { prop: 'aria-label', options: ['Loading', 'Syncing'], default: 'Loading' },
    ],
  },
  emptyState: {
    name: 'EmptyState',
    component: EmptyState,
    props: { style: { width: 360, maxWidth: '100%' } },
    controls: [
      { prop: 'title', options: ['No messages yet', 'No results for “bluetooth”'], default: null },
      { prop: 'description', options: ['When someone writes to you, it shows up here.', 'none'], unset: 'none', default: null },
      {
        prop: 'icon',
        options: ['inbox', 'search', 'none'],
        unset: 'none',
        default: null,
        values: {
          inbox: { live: <Icon name="inbox" size={28} />, code: '<Icon name="inbox" size={28} />' },
          search: { live: <Icon name="search" size={28} />, code: '<Icon name="search" size={28} />' },
        },
      },
      {
        prop: 'action',
        options: ['one', 'two', 'none'],
        unset: 'none',
        default: null,
        values: {
          one: { live: <Button onPress={() => {}}>New message</Button>, code: '<Button>New message</Button>' },
          two: {
            live: (
              <>
                <Button onPress={() => {}}>Clear filters</Button>
                <Button variant="ghost" onPress={() => {}}>
                  Browse all
                </Button>
              </>
            ),
            code: '<><Button>Clear filters</Button><Button variant="ghost">Browse all</Button></>',
          },
        },
      },
    ],
  },
  messageBubble: {
    name: 'MessageBubble',
    component: MessageBubble,
    props: { meta: '9:41', style: { width: 320, maxWidth: '100%' } },
    code: 'meta="9:41"',
    children: 'See you at 7 by the river?',
    controls: [
      { prop: 'from', options: ['them', 'me'] },
      { prop: 'variant', options: ['bubble', 'plain'] },
      { prop: 'streaming', options: [false, true] },
    ],
  },
  skeleton: {
    name: 'Skeleton',
    component: Skeleton,
    controls: [
      { prop: 'width', options: [240, 120, 48, '100%'], default: null },
      { prop: 'height', options: [16, 40, 48, 120], default: 16 },
      { prop: 'radius', options: ['sm', 'md', 'lg', 'full', 0] },
    ],
  },
  datePicker: {
    name: 'DatePicker',
    component: DatePicker,
    value: dateValue,
    code: 'value={value} onValueChange={setValue}',
    controls: [
      { prop: 'display', options: ['calendar', 'wheel'] },
      { prop: 'mode', options: ['single', 'range', 'multiple'] },
      { prop: 'weekdayFormat', options: ['auto', 'short', 'narrow'], unset: 'auto' },
      { prop: 'firstDayOfWeek', options: [0, 1, 6], default: null, initial: 0 },
      { prop: 'showOutsideDays', options: [true, false] },
      { prop: 'fixedWeeks', options: [true, false] },
      { prop: 'showWeekdays', options: [true, false] },
      { prop: 'enableQuickJump', options: [true, false] },
    ],
  },
  datePickerField: {
    name: 'DatePickerField',
    component: DatePickerField,
    changeProp: 'onValueChange',
    props: { label: 'Due date', placeholder: 'Pick a date' },
    value: null,
    code: 'label="Due date" placeholder="Pick a date" value={date} onValueChange={setDate}',
    controls: [
      PRESENTATION,
      { prop: 'display', options: ['calendar', 'wheel'] },
      { prop: 'confirmOnSelect', options: [false, true] },
      { prop: 'typeable', options: [true, false] },
      CLEARABLE,
    ],
  },
  dateRange: {
    name: 'DatePicker',
    component: DatePicker,
    value: dateValue,
    code: 'value={value} onValueChange={setValue}',
    controls: [
      { prop: 'mode', options: ['single', 'range', 'multiple', 'ranges'], initial: 'range' },
      { prop: 'allowSingleDayRange', options: [true, false] },
      { prop: 'maxRangeDays', options: [7, 14, 30], default: null, initial: 14 },
      { prop: 'maxSelections', options: [3, 5, 10], default: null, initial: 5 },
      { prop: 'maxRanges', options: [2, 3, 5], default: null, initial: 3 },
    ],
  },
  dateRangeField: {
    name: 'DatePickerField',
    component: DatePickerField,
    changeProp: 'onValueChange',
    props: { label: 'Your stay', placeholder: 'Add dates' },
    value: dateValue,
    code: 'label="Your stay" placeholder="Add dates" value={stay} onValueChange={setStay}',
    controls: [PRESENTATION, { prop: 'mode', options: ['range', 'multiple', 'ranges'], default: null }, CLEARABLE],
  },
  dateWheelPicker: {
    platforms: false,
    name: 'DateWheelPicker',
    component: DateWheelPicker,
    value: new Date(1990, 4, 17),
    code: 'value={date} onValueChange={setDate}',
    controls: [
      {
        prop: 'order',
        options: [
          ['day', 'month', 'year'],
          ['month', 'day', 'year'],
          ['year', 'month', 'day'],
        ],
        default: null,
      },
      { prop: 'monthFormat', options: ['long', 'short', 'numeric'] },
      { prop: 'loop', options: [true, false] },
      { prop: 'variant', options: ['3d', 'flat'] },
    ],
  },
  birthdayField: {
    name: 'DatePickerField',
    component: DatePickerField,
    changeProp: 'onValueChange',
    props: { label: 'Birthday', placeholder: 'Pick a date', display: 'wheel' },
    value: null,
    code: 'label="Birthday" placeholder="Pick a date" display="wheel" value={date} onValueChange={setDate}',
    controls: [PRESENTATION, CLEARABLE],
  },
  monthPicker: {
    name: 'MonthPicker',
    component: MonthPicker,
    value: new Date(2026, 9, 1),
    code: 'value={month} onValueChange={setMonth}',
    controls: [
      { prop: 'display', options: ['auto', 'wheel', 'grid'], unset: 'auto' },
      { prop: 'monthFormat', options: ['long', 'short', 'numeric'] },
      { prop: 'locale', options: ['en-US', 'de-DE', 'ja-JP'], default: null },
      { prop: 'loop', options: [true, false] },
    ],
  },
  monthPickerField: {
    name: 'MonthPickerField',
    component: MonthPickerField,
    changeProp: 'onValueChange',
    props: { label: 'Report month', placeholder: 'Pick a month' },
    value: () => undefined,
    code: 'label="Report month" placeholder="Pick a month" value={month} onValueChange={setMonth}',
    controls: [PRESENTATION, { prop: 'display', options: ['auto', 'wheel', 'grid'], unset: 'auto' }, CLEARABLE],
  },
  weekStrip: {
    name: 'WeekStrip',
    component: WeekStrip,
    value: new Date(2026, 9, 28),
    code: 'value={day} onValueChange={setDay}',
    controls: [
      { prop: 'firstDayOfWeek', options: [0, 1, 6], default: null },
      { prop: 'weekdayFormat', options: ['short', 'narrow'], default: null },
      { prop: 'showHeader', options: [true, false] },
      { prop: 'showWeekdays', options: [true, false] },
      { prop: 'enableSwipe', options: [true, false] },
    ],
  },
  expandableCalendar: {
    name: 'ExpandableCalendar',
    component: ExpandableCalendar,
    value: new Date(2026, 9, 14),
    code: 'value={day} onValueChange={setDay}',
    controls: [
      { prop: 'defaultExpanded', options: [false, true] },
      { prop: 'firstDayOfWeek', options: [0, 1, 6], default: null },
      { prop: 'weekdayFormat', options: ['short', 'narrow'], default: null },
      { prop: 'showHeader', options: [true, false] },
      { prop: 'enableSwipe', options: [true, false] },
    ],
  },
  timePicker: {
    name: 'TimePicker',
    component: TimePicker,
    value: new Date(2026, 9, 26, 9, 41, 0),
    code: 'value={time} onValueChange={setTime}',
    controls: [
      { prop: 'display', options: ['auto', 'wheel', 'dial', 'input', 'list'], unset: 'auto' },
      { prop: 'format', options: ['auto', '12h', '24h'] },
      { prop: 'showSeconds', options: [false, true] },
      { prop: 'minuteInterval', options: [1, 5, 15, 30] },
      { prop: 'dayPeriodFirst', options: [false, true] },
      { prop: 'loop', options: [true, false] },
      { prop: 'variant', options: ['3d', 'flat'] },
    ],
  },
  timePickerField: {
    name: 'TimePickerField',
    component: TimePickerField,
    changeProp: 'onValueChange',
    props: { label: 'Alarm', placeholder: 'Set a time' },
    value: () => undefined,
    code: 'label="Alarm" placeholder="Set a time" value={time} onValueChange={setTime}',
    controls: [
      PRESENTATION,
      { prop: 'display', options: ['auto', 'wheel', 'dial', 'input', 'list'], unset: 'auto' },
      { prop: 'format', options: ['auto', '12h', '24h'] },
      CLEARABLE,
    ],
  },
  timeRange: {
    name: 'TimeRangePicker',
    component: TimeRangePicker,
    value: { start: new Date(2026, 9, 26, 9, 0), end: new Date(2026, 9, 26, 17, 0) },
    code: 'value={hours} onValueChange={setHours}',
    controls: [
      { prop: 'display', options: ['auto', 'wheel', 'dial', 'input', 'list'], unset: 'auto' },
      { prop: 'format', options: ['auto', '12h', '24h'] },
      { prop: 'minuteInterval', options: [1, 5, 15, 30], initial: 15 },
      { prop: 'minDuration', options: [30, 60, 120], default: null, initial: 60 },
      { prop: 'allowOvernight', options: [true, false] },
    ],
  },
  timeRangeField: {
    name: 'TimeRangePickerField',
    component: TimeRangePickerField,
    changeProp: 'onValueChange',
    props: { label: 'Opening hours', placeholder: 'Set hours', minuteInterval: 15 },
    value: () => undefined,
    code: 'label="Opening hours" placeholder="Set hours" minuteInterval={15} value={hours} onValueChange={setHours}',
    controls: [
      PRESENTATION,
      { prop: 'display', options: ['auto', 'wheel', 'dial', 'input', 'list'], unset: 'auto' },
      { prop: 'format', options: ['auto', '12h', '24h'] },
      CLEARABLE,
    ],
  },
  durationPicker: {
    name: 'DurationPicker',
    component: DurationPicker,
    value: 5400,
    code: 'value={seconds} onValueChange={setSeconds}',
    controls: [
      { prop: 'display', options: ['auto', 'wheel', 'input', 'list'], unset: 'auto' },
      { prop: 'showHours', options: [true, false] },
      { prop: 'showSeconds', options: [false, true] },
      { prop: 'minuteInterval', options: [1, 5, 15], default: 1 },
      { prop: 'loop', options: [true, false] },
      { prop: 'variant', options: ['3d', 'flat'] },
    ],
  },
  durationPickerField: {
    name: 'DurationPickerField',
    component: DurationPickerField,
    changeProp: 'onValueChange',
    props: { label: 'Timer', placeholder: 'Set a timer', minuteInterval: 5 },
    value: () => undefined,
    code: 'label="Timer" placeholder="Set a timer" minuteInterval={5} value={seconds} onValueChange={setSeconds}',
    controls: [PRESENTATION, { prop: 'showSeconds', options: [false, true] }, CLEARABLE],
  },
  dateTimePicker: {
    wide: true,
    name: 'DateTimePicker',
    component: DateTimePicker,
    value: new Date(2026, 9, 26, 9, 41, 0),
    code: 'value={date} onValueChange={setDate}',
    controls: [
      { prop: 'display', options: ['auto', 'wheel', 'calendar'], unset: 'auto' },
      { prop: 'timePosition', options: ['auto', 'beside', 'below'], unset: 'auto' },
      { prop: 'timeDisplay', options: ['auto', 'wheel', 'dial', 'input', 'list'], unset: 'auto' },
      { prop: 'format', options: ['auto', '12h', '24h'] },
      { prop: 'minuteInterval', options: [1, 5, 15, 30] },
      { prop: 'showSeconds', options: [false, true] },
      { prop: 'variant', options: ['3d', 'flat'] },
    ],
  },
  dateTimePickerField: {
    name: 'DateTimePickerField',
    component: DateTimePickerField,
    changeProp: 'onValueChange',
    props: { label: 'Reminder', placeholder: 'Set a reminder' },
    value: () => undefined,
    code: 'label="Reminder" placeholder="Set a reminder" value={date} onValueChange={setDate}',
    controls: [
      PRESENTATION,
      { prop: 'display', options: ['auto', 'wheel', 'calendar'], unset: 'auto' },
      { prop: 'minuteInterval', options: [1, 5, 15, 30] },
      CLEARABLE,
    ],
  },
  selectPicker: {
    name: 'Select',
    component: Select,
    props: {
      label: 'Project',
      options: toOptions([
        'Website redesign',
        'Mobile app 3.0',
        'Q4 launch',
        'Brand refresh',
        'Help center',
        'Hiring',
        'Onboarding',
        'Pricing page',
      ]),
    },
    value: ({ multiple }: PlaygroundSelection) => (multiple ? ['Q4 launch'] : 'Q4 launch'),
    code: 'label="Project" options={projects} value={value} onValueChange={setValue}',
    controls: [
      PRESENTATION,
      { prop: 'multiple', options: [false, true] },
      CLEARABLE,
      { prop: 'searchable', options: [true, false], default: null },
      { prop: 'chips', options: [true, false] },
      { prop: 'closeOnSelect', options: [true, false] },
      { prop: 'showCheckmarks', options: [true, false] },
      REQUIRED,
      ERROR,
      { prop: 'disabled', options: [false, true] },
      { prop: 'loading', options: [false, true] },
    ],
  },
  selectList: {
    name: 'SelectList',
    component: SelectList,
    props: {
      listHeight: 260,
      options: toOptions(['Canada', 'France', 'Germany', 'Italy', 'Japan', 'Mexico', 'Portugal', 'Spain', 'Sweden', 'United States']),
    },
    value: ({ multiple }: PlaygroundSelection) => (multiple ? ['Japan'] : 'Japan'),
    code: 'options={countries} value={value} onValueChange={setValue}',
    controls: [
      { prop: 'multiple', options: [false, true] },
      { prop: 'searchable', options: [true, false], default: null },
      { prop: 'showCheckmarks', options: [true, false] },
      { prop: 'loading', options: [false, true] },
    ],
  },
  countryPicker: {
    name: 'CountryPicker',
    component: CountryPicker,
    props: { label: 'Country', preferred: ['US', 'GB', 'DE'] },
    value: ({ multiple }: PlaygroundSelection) => (multiple ? ['FR', 'JP'] : 'FR'),
    code: "label=\"Country\" preferred={['US', 'GB', 'DE']} value={value} onValueChange={setValue}",
    controls: [
      PRESENTATION,
      { prop: 'showDialCode', options: [false, true] },
      { prop: 'multiple', options: [false, true] },
      CLEARABLE,
      { prop: 'locale', options: ['en', 'de', 'ar', 'ja'], default: null },
      { prop: 'disabled', options: [false, true] },
    ],
  },
  languagePicker: {
    name: 'LanguagePicker',
    component: LanguagePicker,
    props: { label: 'App language', preferred: ['en', 'es'] },
    value: ({ multiple }: PlaygroundSelection) => (multiple ? ['en', 'fr'] : 'fr'),
    code: "label=\"App language\" preferred={['en', 'es']} value={value} onValueChange={setValue}",
    controls: [
      PRESENTATION,
      { prop: 'showFlag', options: [true, false] },
      { prop: 'multiple', options: [false, true] },
      CLEARABLE,
      { prop: 'locale', options: ['en', 'de', 'ar', 'ja'], default: null },
      { prop: 'disabled', options: [false, true] },
    ],
  },
  phoneField: {
    name: 'PhoneField',
    component: PhoneField,
    props: { label: 'Phone', preferred: ['US', 'GB', 'DE'] },
    value: '+12015550123',
    code: "label=\"Phone\" preferred={['US', 'GB', 'DE']} value={phone} onValueChange={setPhone}",
    controls: [
      PRESENTATION,
      { prop: 'locale', options: ['en', 'de', 'ar', 'ja'], default: null },
      REQUIRED,
      ERROR,
      { prop: 'disabled', options: [false, true] },
    ],
  },
  timeZonePicker: {
    name: 'TimeZonePicker',
    component: TimeZonePicker,
    props: { label: 'Time zone' },
    value: ({ multiple }: PlaygroundSelection) => (multiple ? ['Europe/Lisbon', 'Asia/Tokyo'] : 'Europe/Lisbon'),
    code: 'label="Time zone" value={timeZone} onValueChange={setTimeZone}',
    controls: [
      PRESENTATION,
      { prop: 'multiple', options: [false, true] },
      CLEARABLE,
      { prop: 'locale', options: ['en', 'de', 'ar', 'ja'], default: null },
      { prop: 'disabled', options: [false, true] },
    ],
  },
  segmentedControl: {
    name: 'SegmentedControl',
    component: SegmentedControl,
    props: {
      items: [
        { label: 'List', value: 'list', icon: <Icon name="layoutList" size="sm" /> },
        { label: 'Grid', value: 'grid', icon: <Icon name="layoutGrid3" size="sm" /> },
        { label: 'Map', value: 'map', icon: <Icon name="map" size="sm" /> },
        { label: 'Calendar', value: 'calendar', icon: <Icon name="calendar" size="sm" /> },
      ],
    },
    value: 'grid',
    code: 'items={views} value={view} onValueChange={setView}',
    controls: [
      { prop: 'iconPosition', options: ['left', 'right', 'top', 'bottom'] },
      { prop: 'showArrows', options: [false, true] },
      { prop: 'arrowPosition', options: ['outside', 'overlay'] },
    ],
  },
  chipGroup: {
    name: 'ChipGroup',
    component: ChipGroup,
    props: {
      items: [
        { label: 'List', value: 'list', icon: <Icon name="layoutList" size="sm" /> },
        { label: 'Grid', value: 'grid', icon: <Icon name="layoutGrid3" size="sm" /> },
        { label: 'Map', value: 'map', icon: <Icon name="map" size="sm" /> },
        { label: 'Calendar', value: 'calendar', icon: <Icon name="calendar" size="sm" /> },
      ],
    },
    value: ({ type }: PlaygroundSelection) => (type === 'multiple' ? ['grid', 'map'] : 'grid'),
    code: 'items={views} value={view} onValueChange={setView}',
    controls: [
      { prop: 'type', options: ['single', 'multiple'] },
      { prop: 'iconPosition', options: ['left', 'right', 'top', 'bottom'] },
      { prop: 'showArrows', options: [false, true] },
      { prop: 'arrowPosition', options: ['outside', 'overlay'] },
    ],
  },
  wheelPicker: {
    platforms: false,
    name: 'WheelPicker',
    component: WheelPicker,
    props: { 'aria-label': 'Size', items: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
    value: 'M',
    code: 'aria-label="Size" items={sizes} value={size} onValueChange={setSize}',
    controls: [
      { prop: 'variant', options: ['3d', 'flat'] },
      { prop: 'loop', options: [false, true] },
      { prop: 'visibleItems', options: [3, 5, 7], default: 5 },
      { prop: 'textAlign', options: ['center', 'left', 'right'] },
      { prop: 'showIndicator', options: [true, false] },
      { prop: 'keyboardInput', options: [true, false] },
      { prop: 'disabled', options: [false, true] },
    ],
  },
  wheelPickerField: {
    name: 'WheelPickerField',
    component: WheelPickerField,
    changeProp: 'onValueChange',
    props: { label: 'Size', placeholder: 'Choose a size', items: ['XS', 'S', 'M', 'L', 'XL'] },
    value: () => undefined,
    code: 'label="Size" placeholder="Choose a size" items={sizes} value={size} onValueChange={setSize}',
    controls: [PRESENTATION, { prop: 'variant', options: ['3d', 'flat'] }, CLEARABLE],
  },
  multiWheelPicker: {
    platforms: false,
    name: 'MultiWheelPicker',
    component: MultiWheelPicker,
    props: {
      separator: ':',
      columns: [
        { key: 'h', 'aria-label': 'Hours', items: twoDigits(24), defaultValue: 9 },
        { key: 'm', 'aria-label': 'Minutes', items: twoDigits(60), defaultValue: 41, loop: true },
      ],
    },
    code: 'columns={columns} separator=":"',
    controls: [
      { prop: 'variant', options: ['3d', 'flat'] },
      { prop: 'visibleItems', options: [3, 5, 7], default: 5 },
      { prop: 'itemHeight', options: [32, 40, 52], default: 40 },
    ],
  },
  emojiPicker: {
    name: 'EmojiPicker',
    component: EmojiPicker,
    props: { onSelect: () => {} },
    code: 'onSelect={insert}',
    controls: [
      { prop: 'categoryBarPosition', options: ['auto', 'top', 'bottom'] },
      { prop: 'columns', options: [6, 8, 10], default: 8 },
      { prop: 'searchable', options: [true, false] },
      { prop: 'showCategoryBar', options: [true, false] },
      { prop: 'showSectionHeaders', options: [true, false] },
      { prop: 'showSkinTones', options: [true, false] },
      { prop: 'showRecent', options: [true, false] },
    ],
  },
  emojiPickerField: {
    name: 'EmojiPickerField',
    component: EmojiPickerField,
    changeProp: 'onValueChange',
    props: { label: 'Icon', placeholder: 'Pick an icon' },
    value: () => undefined,
    code: 'label="Icon" placeholder="Pick an icon" value={icon} onSelect={setIcon}',
    controls: [PRESENTATION, { prop: 'closeOnSelect', options: [true, false] }, CLEARABLE],
  },
  colorPicker: {
    name: 'ColorPicker',
    component: ColorPicker,
    value: '#E91E63',
    code: 'value={color} onValueChange={setColor}',
    controls: [
      { prop: 'showAlpha', options: [false, true] },
      { prop: 'showCustom', options: [true, false] },
    ],
  },
  slider: {
    name: 'Slider',
    component: Slider,
    props: { 'aria-label': 'Volume' },
    value: ({ range }: PlaygroundSelection) => (range ? [20, 80] : 40),
    code: 'value={volume} onValueChange={setVolume} aria-label="Volume"',
    controls: [
      { prop: 'range', options: [false, true] },
      { prop: 'step', options: [1, 10, 0], default: 1 },
      { prop: 'showSteps', options: [false, true] },
      {
        prop: 'marks',
        options: ['none', 'quarters'],
        unset: 'none',
        values: {
          quarters: { live: [0, { value: 25, label: '25' }, { value: 50, label: '50' }, { value: 75, label: '75' }, 100], code: 'marks' },
        },
      },
      { prop: 'snapToMarks', options: [false, true] },
      { prop: 'valueLabel', options: ['auto', 'never', 'drag', 'always'], unset: 'auto' },
      { prop: 'minimumIcon', options: ['none', 'speaker'], unset: 'none', values: { speaker: icon('volumeOff') } },
      { prop: 'maximumIcon', options: ['none', 'speaker'], unset: 'none', values: { speaker: icon('volume') } },
      DISABLED,
    ],
  },
  rating: {
    platforms: false,
    name: 'Rating',
    component: Rating,
    // A row of stars is as wide as its stars, so the preview centres it.
    props: { style: { alignSelf: 'center' } },
    value: 3,
    code: 'value={stars} onValueChange={setStars}',
    controls: [
      { prop: 'step', options: [1, 0.5], default: 1 },
      { prop: 'max', options: [5, 10, 3], default: 5 },
      { prop: 'readOnly', options: [false, true] },
      { prop: 'disabled', options: [false, true] },
    ],
  },
  otpField: {
    name: 'InputOTP',
    component: InputOTP,
    value: '',
    code: 'value={code} onValueChange={setCode} onComplete={verify}',
    controls: [
      { prop: 'length', options: [6, 4, 8], default: 6 },
      { prop: 'inputMode', options: ['numeric', 'text'], default: 'numeric' },
      { prop: 'variant', options: ['boxes', 'bare'], default: 'boxes' },
      { prop: 'secureTextEntry', options: [false, true] },
      { prop: 'error', options: ['none', 'That code didn’t match'], unset: 'none' },
      { prop: 'disabled', options: [false, true] },
    ],
  },
  signInCentered: {
    wide: true,
    platforms: false,
    name: 'SignInCentered',
    component: SignInCenteredDemo,
    code: 'title="Sign in to Kite" onEmail={sendCode} onCode={checkCode} onProvider={signInWith} onSignedIn={openApp}',
    controls: [
      { prop: 'codeLength', options: [6, 4, 8], default: 6 },
      {
        prop: 'providers',
        options: ['all', 'apple', 'passkey'],
        unset: 'all',
        values: {
          apple: { live: ['apple', 'google'], code: "['apple', 'google']" },
          passkey: { live: ['passkey'], code: "['passkey']" },
        },
      },
    ],
  },
  colorPickerField: {
    name: 'ColorPickerField',
    component: ColorPickerField,
    changeProp: 'onValueChange',
    props: { label: 'Label color', placeholder: 'Pick a color' },
    value: () => undefined,
    code: 'label="Label color" placeholder="Pick a color" value={color} onValueChange={setColor}',
    controls: [PRESENTATION, { prop: 'showAlpha', options: [false, true] }, CLEARABLE],
  },
  pickerField: {
    name: 'DatePickerField',
    component: DatePickerField,
    changeProp: 'onValueChange',
    props: { label: 'Dates', placeholder: 'Pick dates' },
    value: dateValue,
    code: 'label="Dates" placeholder="Pick dates" value={value} onValueChange={setValue}',
    controls: [
      { prop: 'mode', options: ['single', 'range', 'multiple', 'ranges'] },
      { prop: 'display', options: ['calendar', 'wheel'] },
      PRESENTATION,
      CLEARABLE,
      { prop: 'confirmOnSelect', options: [false, true] },
      REQUIRED,
      ERROR,
      { prop: 'disabled', options: [false, true] },
    ],
  },
  pickerSheet: {
    name: 'DatePickerSheet',
    component: DatePickerSheet,
    opener: 'Pick dates',
    changeProp: 'onConfirm',
    props: { title: 'Dates' },
    value: dateValue,
    code: 'open={open} onOpenChange={setOpen} value={value} onConfirm={setValue}',
    controls: [
      { prop: 'presentation', options: ['auto', 'bottomSheet', 'modal'] },
      { prop: 'mode', options: ['single', 'range', 'multiple'] },
      { prop: 'display', options: ['calendar', 'wheel'] },
      { prop: 'confirmOnSelect', options: [false, true] },
      { prop: 'showCancel', options: [true, false] },
    ],
  },
  bottomSheet: {
    name: 'BottomSheet',
    component: BottomSheet,
    opener: 'Open sheet',
    props: { title: 'Share' },
    code: 'open={open} onOpenChange={setOpen} title="Share"',
    controls: [
      { prop: 'presentation', options: ['auto', 'bottomSheet', 'modal'] },
      {
        prop: 'snapPoints',
        options: ['none', 'three', 'content'],
        unset: 'none',
        values: {
          three: { live: [0.3, 0.6, 0.9], code: '[0.3, 0.6, 0.9]' },
          content: { live: ['content', 0.9], code: "['content', 0.9]" },
        },
      },
      { prop: 'enableSwipeToClose', options: [true, false] },
      { prop: 'draggable', options: [true, false], default: null },
      { prop: 'expandable', options: [true, false] },
      { prop: 'closeOnBackdropPress', options: [true, false] },
      { prop: 'showCloseButton', options: [true, false] },
      { prop: 'showHandle', options: [true, false] },
    ],
    children: (
      <View style={styles.sheetActions}>
        {['Copy link', 'Send via message', 'Share to…'].map((action) => (
          <UIText key={action}>{action}</UIText>
        ))}
      </View>
    ),
  },
  actionSheet: {
    name: 'ActionSheet',
    component: ActionSheet,
    opener: 'Photo options',
    props: {
      title: 'Profile photo',
      actions: [{ label: 'Take photo' }, { label: 'Choose from library' }, { label: 'Remove photo', destructive: true }],
    },
    code: 'open={open} onOpenChange={setOpen} title="Profile photo" actions={actions}',
    controls: [
      { prop: 'presentation', options: ['auto', 'bottomSheet', 'modal'] },
      { prop: 'showCancel', options: ['auto', true, false], unset: 'auto' },
    ],
  },
  menu: {
    name: 'DropdownMenu',
    component: DropdownMenu,
    props: {
      'aria-label': 'Note options',
      style: { alignSelf: 'center' },
      styles: { trigger: styles.pill },
      actions: [
        { label: 'Edit', icon: <Icon name="edit" size="sm" />, shortcut: '⌘E' },
        { label: 'Duplicate', icon: <Icon name="copy" size="sm" />, shortcut: '⌘D' },
        { label: 'Move to', icon: <Icon name="folder" size="sm" />, actions: [{ label: 'Personal' }, { label: 'Work', selected: true }] },
        { label: 'Pin to top', icon: <Icon name="pin" size="sm" />, selected: true },
        { label: 'Delete', icon: <Icon name="trash" size="sm" />, destructive: true, separator: true },
      ],
    },
    code: 'actions={actions} aria-label="Note options"',
    controls: [
      { prop: 'align', options: ['auto', 'start', 'end'] },
      { prop: 'title', options: ['none', 'Note'], unset: 'none' },
      { prop: 'presentation', options: ['menu', 'sheet'] },
      { prop: 'openOnLongPress', options: [false, true] },
      { prop: 'disabled', options: [false, true] },
    ],
    children: <DropdownMenuTrigger />,
  },
  textField: {
    name: 'TextField',
    component: TextField,
    props: { label: 'Email', placeholder: 'you@example.com', keyboardType: 'email-address', autoCapitalize: 'none' },
    value: '',
    code: 'label="Email" placeholder="you@example.com" value={email} onValueChange={setEmail}',
    controls: [
      { prop: 'helperText', options: ['none', "We'll send the receipt here"], unset: 'none', initial: "We'll send the receipt here" },
      { prop: 'startIcon', options: ['none', 'mail'], unset: 'none', values: { mail: icon('mail') } },
      { prop: 'prefix', options: ['none', '$', 'https://'], unset: 'none' },
      { prop: 'suffix', options: ['none', 'kg', '.com'], unset: 'none' },
      { prop: 'dir', options: ['none', 'ltr', 'rtl', 'auto'], unset: 'none' },
      CLEARABLE,
      { prop: 'secureTextEntry', options: [false, true] },
      { prop: 'passwordToggle', options: [true, false] },
      { prop: 'maxLength', options: ['none', 40], unset: 'none' },
      { prop: 'showCount', options: [false, true] },
      REQUIRED,
      ERROR,
      { prop: 'readOnly', options: [false, true] },
      DISABLED,
    ],
  },
  textArea: {
    name: 'TextArea',
    component: TextArea,
    props: { label: 'Bio', placeholder: 'A few words about you', maxLength: 160 },
    value: '',
    code: 'label="Bio" placeholder="A few words about you" maxLength={160} value={bio} onValueChange={setBio}',
    controls: [
      { prop: 'minRows', options: [3, 2, 5], default: 3 },
      { prop: 'maxRows', options: ['none', 6, 10], unset: 'none' },
      { prop: 'showCount', options: [false, true], initial: true },
      REQUIRED,
      ERROR,
      { prop: 'disabled', options: [false, true] },
    ],
  },
  tagInput: {
    name: 'TagInput',
    component: TagInput,
    props: { label: 'Topics', placeholder: 'Add a topic', defaultValue: ['Design', 'Accessibility', 'Motion'] },
    code: 'label="Topics" placeholder="Add a topic" value={topics} onValueChange={setTopics}',
    controls: [
      { prop: 'max', options: ['none', 3, 5], unset: 'none' },
      {
        prop: 'suggestions',
        options: ['none', 'set'],
        unset: 'none',
        values: { set: { live: ['Color', 'Copywriting', 'Research', 'Typography'], code: 'suggestions' } },
      },
      { prop: 'wrap', options: [true, false] },
      { prop: 'helperText', options: ['none', 'Enter or a comma adds a topic'], unset: 'none', initial: 'Enter or a comma adds a topic' },
      REQUIRED,
      ERROR,
      { prop: 'readOnly', options: [false, true] },
      DISABLED,
    ],
  },
  dialog: {
    name: 'Dialog',
    component: Dialog,
    opener: 'Edit profile',
    props: {
      title: 'Edit profile',
      description: "Make changes to your profile. Save when you're done.",
      actions: [{ label: 'Cancel', variant: 'outline' }, { label: 'Save changes' }],
    },
    code: 'open={open} onOpenChange={setOpen} title="Edit profile" description="Make changes to your profile. Save when you\'re done." actions={actions}',
    controls: [
      { prop: 'dismissible', options: [true, false] },
      { prop: 'showCloseButton', options: [true, false] },
    ],
    children: (
      <Stack gap="sm">
        <TextField label="Name" defaultValue="Ana Ribeiro" />
        <TextField label="Username" defaultValue="ana.ribeiro" autoCapitalize="none" />
      </Stack>
    ),
  },
  alertDialog: {
    name: 'AlertDialog',
    component: AlertDialog,
    opener: 'Delete note',
    props: {
      title: 'Delete this note?',
      description: "It's removed from all your devices. This can't be undone.",
      confirmLabel: 'Delete',
      destructive: true,
    },
    code: 'open={open} onOpenChange={setOpen} title="Delete this note?" description="It\'s removed from all your devices. This can\'t be undone." confirmLabel="Delete" destructive',
    controls: [{ prop: 'dismissible', options: [true, false] }],
  },
  popover: {
    name: 'PopoverContent',
    component: PopoverDemo,
    props: { 'aria-label': 'Details', style: { width: 240, maxWidth: '100%' } },
    code: 'aria-label="Details"',
    controls: [
      { prop: 'side', options: ['bottom', 'top', 'left', 'right'] },
      { prop: 'align', options: ['center', 'start', 'end'] },
      { prop: 'arrow', options: ['auto', true, false], unset: 'auto' },
      { prop: 'presentation', options: ['popover', 'sheet'] },
    ],
    children: <UIText>Your plan renews on the 1st of each month.</UIText>,
  },
  tooltip: {
    name: 'Tooltip',
    component: Tooltip,
    props: { content: 'Copy link' },
    code: 'content="Copy link"',
    controls: [
      { prop: 'side', options: ['top', 'bottom', 'left', 'right'] },
      { prop: 'align', options: ['center', 'start', 'end'] },
      { prop: 'delayDuration', options: [500, 0, 1000] },
    ],
    children: (
      <Button size="icon" variant="outline" aria-label="Copy link" style={styles.centered} onPress={() => {}}>
        <Icon name="link" />
      </Button>
    ),
  },
  toast: {
    name: 'Toaster',
    component: ToastDemo,
    controls: [
      { prop: 'position', options: ['auto', 'top', 'bottom'], unset: 'auto' },
      { prop: 'max', options: [3, 1, 5] },
      { prop: 'duration', options: [4000, 2000, 8000] },
      { prop: 'closeButton', options: [true, false], default: true },
    ],
  },
  tabs: {
    name: 'Tabs',
    component: Tabs,
    props: {
      style: { width: 360, maxWidth: '100%' },
      'aria-label': 'Settings',
      items: [
        {
          value: 'account',
          label: 'Account',
          icon: <Icon name="user" size="sm" />,
          content: (
            <Stack gap="sm">
              <TextField label="Name" defaultValue="Ana Ribeiro" />
              <Button style={styles.atStart} onPress={() => {}}>
                Save
              </Button>
            </Stack>
          ),
        },
        {
          value: 'password',
          label: 'Password',
          group: 'Security',
          icon: <Icon name="lock" size="sm" />,
          content: (
            <Stack gap="sm">
              <TextField label="Current password" secureTextEntry />
              <TextField label="New password" secureTextEntry helperText="At least 12 characters" />
            </Stack>
          ),
        },
        { value: 'team', label: 'Team', group: 'Workspace', disabled: true, content: null },
      ],
    },
    code: 'items={tabs} aria-label="Settings"',
    controls: [
      { prop: 'variant', options: ['auto', 'pills', 'underline'], unset: 'auto' },
      { prop: 'orientation', options: ['horizontal', 'vertical'] },
    ],
  },
  collapsible: {
    name: 'Collapsible',
    component: CollapsibleDemo,
    props: { style: { width: 320, maxWidth: '100%' } },
    controls: [
      { prop: 'iconPosition', options: ['auto', 'start', 'end', 'none'], unset: 'auto' },
      { prop: 'rotation', options: ['auto', false], unset: 'auto' },
      { prop: 'disabled', options: [false, true] },
    ],
  },
  modal: {
    name: 'Modal',
    component: ModalDemo,
    opener: 'Edit profile',
    props: {
      title: 'Edit profile',
      description: 'Changes show on your public page.',
      actions: [{ label: 'Cancel', variant: 'outline' }, { label: 'Save' }],
    },
    code: 'open={open} onOpenChange={setOpen} title="Edit profile" description="Changes show on your public page." actions={actions}',
    controls: [
      { prop: 'size', options: ['md', 'sm', 'lg', 'xl', 'full'] },
      { prop: 'fullScreen', options: ['auto', true, false], unset: 'auto' },
      { prop: 'showCloseButton', options: [true, false] },
      { prop: 'dismissible', options: [true, false] },
      {
        prop: 'footer',
        options: ['none', 'note'],
        unset: 'none',
        values: { note: { live: <UIText color="textSecondary">Saved 2 min ago</UIText>, code: '<Text>Saved 2 min ago</Text>' } },
      },
      {
        prop: 'returnFocusRef',
        options: ['none', 'menuButton'],
        unset: 'none',
        values: { menuButton: { live: 'menuButton', code: 'menuButton' } },
      },
    ],
    children: (
      <Stack gap="sm">
        <TextField label="Name" defaultValue="Ana Ribeiro" />
        <TextArea label="Bio" defaultValue="Product designer in Lisbon." />
      </Stack>
    ),
  },
  accordion: {
    name: 'Accordion',
    component: Accordion,
    props: {
      type: 'single',
      collapsible: true,
      defaultValue: 'shipping',
      style: { width: 340, maxWidth: '100%' },
      items: [
        {
          value: 'shipping',
          title: 'How long does shipping take?',
          content: <UIText color="textSecondary">Orders ship within two working days.</UIText>,
        },
        { value: 'returns', title: 'Can I return an item?', content: <UIText color="textSecondary">Yes, within 30 days.</UIText> },
        { value: 'warranty', title: 'Is there a warranty?', content: <UIText color="textSecondary">Two years on every product.</UIText> },
      ],
    },
    code: 'items={faqs} type="single" collapsible defaultValue="shipping"',
    controls: [DISABLED],
  },
  carousel: {
    name: 'Carousel',
    component: Carousel,
    props: { 'aria-label': 'Featured', style: { width: 340, maxWidth: '100%' } },
    code: 'aria-label="Featured"',
    children: SLIDES.map((slide) => (
      <Stack key={slide.photo} gap="xs">
        <Image src={`https://patine.dev/photos/${slide.photo}.webp`} height={150} radius="lg" alt={slide.alt} />
        <UIText weight="medium">{slide.title}</UIText>
      </Stack>
    )),
    controls: [
      { prop: 'itemWidth', options: ['100%', '85%', '70%'] },
      { prop: 'loop', options: [false, true] },
      { prop: 'autoplay', options: [false, true] },
      { prop: 'align', options: ['center', 'start'] },
    ],
  },
  qrCode: {
    name: 'QRCode',
    component: QRCode,
    props: { value: 'https://github.com/patine-ui/patine' },
    code: 'value="https://github.com/patine-ui/patine"',
    controls: [
      { prop: 'errorCorrection', options: ['M', 'L', 'Q', 'H'] },
      { prop: 'size', options: [200, 140, 260] },
      { prop: 'quietZone', options: [4, 2, 0] },
    ],
  },
  sortableList: {
    name: 'SortableList',
    component: SortableDemo,
    code: 'data={stops} onReorder={setStops} keyExtractor={(stop) => stop.name} canDrag={(stop) => !stop.last} renderItem={renderStop}',
    controls: [
      { prop: 'variant', options: ['outline', 'plain'] },
      { prop: 'activation', options: ['longPress', 'handle'] },
      { prop: 'disabled', options: [false, true] },
    ],
  },
  swipeableRow: {
    name: 'SwipeableRow',
    component: SwipeableDemo,
    code: "trailingActions={[{ label: 'Delete', variant: 'destructive', onPress: remove }]}",
    controls: [
      { prop: 'fullSwipe', options: [false, true] },
      { prop: 'quiet', options: [false, true] },
      { prop: 'disabled', options: [false, true] },
    ],
  },
  imageViewer: {
    name: 'ImageViewer',
    component: ImageViewerDemo,
    code: 'images={photos} open={open} onOpenChange={setOpen}',
    controls: [{ prop: 'swipeToClose', options: [true, false] }],
  },
  photoCrop: {
    name: 'PhotoCrop',
    component: PhotoCropDemo,
    code: 'source={{ uri }} minSize={{ wide: { width: 1200, height: 400 } }} onUse={save}',
    controls: [
      { prop: 'shapes', options: ['all', 'circle', 'wide'] },
      { prop: 'straighten', options: [true, false] },
      { prop: 'warn', options: [true, false] },
    ],
  },
  photoField: {
    name: 'PhotoField',
    component: PhotoFieldDemo,
    code: 'name={user.name} value={user.photo} onValueChange={save} onUpload={upload}',
    controls: [
      { prop: 'upload', options: ['works', 'stops', 'none'] },
      { prop: 'shape', options: ['circle', 'square'] },
      { prop: 'size', options: [208, 128, 256], default: null },
      DISABLED,
    ],
  },
  signaturePad: {
    name: 'SignaturePad',
    component: SignaturePad,
    props: { style: { width: 340, maxWidth: '100%' } },
    controls: [
      { prop: 'strokeWidth', options: [3, 2, 5] },
      { prop: 'height', options: [200, 160, 260] },
      { prop: 'showUndo', options: [true, false] },
      { prop: 'disabled', options: [false, true] },
    ],
  },
  steps: {
    name: 'Steps',
    component: Steps,
    props: {
      steps: [{ title: 'Cart' }, { title: 'Shipping' }, { title: 'Payment' }, { title: 'Review' }],
      style: { width: 360, maxWidth: '100%' },
    },
    code: 'steps={steps}',
    controls: [
      { prop: 'value', options: [1, 0, 2, 4], default: null },
      { prop: 'variant', options: ['steps', 'progress'] },
      { prop: 'orientation', options: ['horizontal', 'vertical'] },
    ],
  },
};
