// The words components show and say by default, in one place so an app can translate them all through PatineProvider's
// `labels`. A component's own label props still win.

/** What the step buttons say to screen readers, for translation. */
export interface StepLabels {
  /** Default: 'Decrease' */
  decrement: string;
  /** Default: 'Increase' */
  increment: string;
}

/** What the field's buttons say, for translation. */
export interface TextFieldLabels {
  /** The clear button, for screen readers. Default: 'Clear' */
  clear: string;
  /** The password toggle while the password is hidden. Default: 'Show' */
  show: string;
  /** The password toggle while the password is shown. Default: 'Hide' */
  hide: string;
  /** The toggle, for screen readers, while the password is hidden. Default: 'Show password' */
  showPassword: string;
  /** The toggle, for screen readers, while the password is shown. Default: 'Hide password' */
  hidePassword: string;
}

/** What SearchField's buttons say, for translation. */
export interface SearchFieldLabels {
  /** What an empty box says. Default: 'Search' */
  placeholder: string;
  /** The clear button, for screen readers. Default: 'Clear search' */
  clear: string;
  /** Default: 'Cancel' */
  cancel: string;
}

/** What a Button's `status` says when it ends, for translation. */
export interface ButtonStatusLabels {
  /** Announced when the work is done. Default: 'Done' */
  success: string;
  /** Announced when it failed. Default: 'Failed' */
  error: string;
}

/** What TagInput says, with `{tag}` and `{max}` filled in, for translation. */
export interface TagInputLabels {
  /** Announced after an add. Default: '{tag} added' */
  added: string;
  /** Announced after a removal. Default: '{tag} removed' */
  removed: string;
  /** A tag's ✕, for screen readers. Default: 'Remove {tag}' */
  remove: string;
  /** Under the field for a repeated tag. Default: '{tag} is already added' */
  duplicate: string;
  /** Under the field past `max`. Default: 'You can add up to {max}' */
  max: string;
  /** The suggestions' name for screen readers. Default: 'Suggestions' */
  suggestions: string;
}

export interface PhotoCropLabels {
  cancel: string;
  use: string;
  /** In place of `use` and `cancel` when the cut is too small */
  useAnyway: string;
  another: string;
  crop: string;
  hint: string;
  hintMouse: string;
  zoom: string;
  zoomIn: string;
  zoomOut: string;
  moveUp: string;
  moveDown: string;
  moveLeft: string;
  moveRight: string;
  preview: string;
  unreadable: string;
  /** The switch between shapes, and its choices */
  shape: string;
  circle: string;
  square: string;
  wide: string;
  straighten: string;
  degrees: (degrees: number) => string;
  tooSmall: string;
  tooSmallText: (width: number, height: number, needWidth: number, needHeight: number) => string;
}

export interface PhotoFieldLabels extends PhotoCropLabels {
  field: string;
  add: string;
  change: string;
  remove: string;
  retry: string;
  drop: string;
  uploading: (percent: number | undefined) => string;
  stopped: string;
  done: string;
  removed: string;
  notPicture: string;
  tooBig: (megabytes: number) => string;
  /** The wide layout's words */
  dropCard: string;
  dropNow: string;
  dropReplace: string;
  undo: string;
  /** The one button on a small finished photo */
  edit: string;
}

export interface SignInLabels {
  /** Default: 'Sign in' */
  title: string;
  /** Default: 'Your email first, then a code.' */
  line: string;
  email: string;
  /** In the empty field. Default: 'you@example.com' */
  emailHint: string;
  /** Default: 'Enter an email address, such as ana@example.com' */
  emailInvalid: string;
  continue: string;
  or: string;
  /** The ways in besides the email. Apple and Google ask for words like these: 'Continue with', 'Sign in with' or 'Sign up with' */
  providers: { apple: string; google: string; passkey: string };
  /** On a way's button while it waits */
  waiting: { apple: string; google: string; passkey: string };
  /** When it said no */
  refused: { apple: string; google: string; passkey: string };
  cancel: string;
  codeTitle: string;
  /** With the code's `{count}` and the `{email}`. Default: 'We sent a {count}-digit code to {email}' */
  codeSent: string;
  checking: string;
  /** Back to the email. Default: 'Use another email' */
  back: string;
  wrongTitle: string;
  wrongLine: string;
  expiredTitle: string;
  expiredLine: string;
  lockedTitle: string;
  lockedLine: string;
  /** Read out with the `{time}` until tries open again. Default: 'Try again in {time}' */
  opensIn: string;
  /** Read out as they do. Default: 'You can try again now' */
  opened: string;
  again: string;
  /** With the `{time}` left. Default: 'New code in {time}' */
  againIn: string;
  sentAgain: string;
  offlineTitle: string;
  offlineEmail: string;
  offlineCode: string;
  offlineOther: string;
  retry: string;
  failed: string;
  /** With the person's `{name}`. Default: 'Welcome back, {name}' */
  welcome: string;
  /** When there is no name. Default: 'Welcome back' */
  welcomeBack: string;
  /** While your app opens. Default: 'Opening' */
  opening: string;
}

export interface SignatureLabels {
  /** Shown on the empty pad. Default: 'Sign here' */
  placeholder: string;
  /** Default: 'Clear' */
  clear: string;
  /** Default: 'Undo' */
  undo: string;
  /** Read by screen readers. Default: 'Signature' */
  label: string;
  /** The pad's value for screen readers. Defaults: 'Signed', 'Empty' */
  signed: string;
  empty: string;
}

export interface ChatComposerLabels {
  /** The input's name for screen readers. Default: 'Message' */
  input: string;
  /** The send button's name. Default: 'Send' */
  send: string;
  /** The stop button's name, shown while `sending` when there's an `onStop`. Default: 'Stop' */
  stop: string;
}

/** How a tool call stands, read after its name. */
export interface ToolCallLabels {
  /** Default: 'waiting' */
  waiting: string;
  /** Default: 'running' */
  running: string;
  /** Default: 'done' */
  done: string;
  /** Default: 'failed' */
  error: string;
}

export interface StepsLabels {
  /** With `{page}` and `{count}`. Default: 'Step {page} of {count}' */
  step: string;
  /** Read after a done step. Default: 'completed' */
  completed: string;
  /** Default: 'error' */
  error: string;
}

/** What the pagination says, for translation. */
export interface PaginationLabels {
  /** Default: 'Pagination' */
  nav: string;
  /** Default: 'Previous' */
  previous: string;
  /** Default: 'Next' */
  next: string;
  /** A page button's name for screen readers. Default: page => `Page ${page}` */
  page: (page: number) => string;
  /** The compact variant's text. Default: (page, count) => `Page ${page} of ${count}` */
  status: (page: number, count: number) => string;
}

export interface TableLabels {
  /** No rows. Default: 'No results.' */
  empty: string;
  /** The header's checkbox, for screen readers. Default: 'Select all rows' */
  selectAll: string;
  /** A row's checkbox, with `{row}`, its first column. Default: 'Select {row}' */
  selectRow: string;
}

export interface AvatarLabels {
  /** The status read after the name. Defaults: 'online', 'away', 'busy', 'offline' */
  online: string;
  away: string;
  busy: string;
  offline: string;
  /** A whole group, with `{names}` and `{last}`. Default: '{names} and {last}' */
  pair: string;
  /** A group with a "+N". Default: 'Maya, Daniel and 3 others' */
  others: (names: string, count: number) => string;
}

/** What a screen reader hears while a reply is written, for translation. */
export interface TypingLabels {
  /** Default: 'Typing' */
  typing: string;
  /** With `{name}`. Default: '{name} is typing' */
  named: string;
}

export interface SortableLabels {
  /** The screen-reader action. Default: 'Move up' */
  moveUp: string;
  /** Default: 'Move down' */
  moveDown: string;
  /** Announced after a move, with `{position}` and `{count}`. Default: 'Moved to position {position} of {count}' */
  moved: string;
  /** Announced as the keyboard picks a row up. Default: 'Picked up, position {position} of {count}' */
  lifted: string;
  /** Announced as it is put down. Default: 'Dropped at position {position} of {count}' */
  dropped: string;
  /** Announced when Escape takes the move back. Default: 'Put back at position {position} of {count}' */
  cancelled: string;
  /** Read on a row on the web: how to move it with keys. Default: 'Press Space to pick up, arrows to move, Space to drop, Escape to put back' */
  keyboardHint: string;
}

export interface CarouselLabels {
  /** The previous-slide arrow. Default: 'Previous slide' */
  previous: string;
  /** The next-slide arrow. Default: 'Next slide' */
  next: string;
  /** Each slide's name, with `{page}` and `{count}` filled in. Default: 'Slide {page} of {count}' */
  slide: string;
}

export interface LightboxLabels {
  /** Default: 'Close' */
  close: string;
  /** Default: 'Previous image' */
  previous: string;
  /** Default: 'Next image' */
  next: string;
  /** The counter, with `{page}` and `{count}`. Default: 'Image {page} of {count}' */
  image: string;
}

// Patine Pro's words. They're typed here so one PatineProvider `labels` translates Pro as well; their English defaults ship
// with Pro, so the free library doesn't carry them.

/** Pro's QueryState and blocks: a failed or empty load. "Try again" is `retry`, the loading name `spinner`. */
export interface QueryStateLabels {
  /** Default: 'Something went wrong' */
  error: string;
  /** Default: 'Check your connection and try again. Nothing you entered was lost.' */
  errorDescription: string;
  /** Default: 'Nothing here yet' */
  empty: string;
}

/** Pro's DataTable. */
export interface DataTableLabels {
  /** A sortable header's name, with `{column}`. Default: 'Sort by {column}' */
  sortBy: string;
  /** Default: 'Select all rows' */
  selectAll: string;
  /** A row's checkbox, with `{row}`. Default: 'Select {row}' */
  selectRow: string;
  /** No rows. Default: 'No results' */
  empty: string;
}

/** Pro's upload family: Dropzone, useUpload and FileUploadList. `{name}`, `{size}`, `{max}`, `{count}` are filled in. */
export interface UploadLabels {
  /** Rejections. Default: '{name} is not a supported file type' */
  type: string;
  /** Default: '{name} is {size}; the limit is {max}' */
  tooLarge: string;
  /** Default: '{name} is smaller than {max}' */
  tooSmall: string;
  /** Default: 'You can add up to {count} files' */
  tooMany: string;
  /** Status lines. Defaults: 'Waiting…', 'Paused', 'Uploaded', 'Upload failed', '{loaded} of {total}', '{time} left' */
  queued: string;
  paused: string;
  done: string;
  failed: string;
  progress: string;
  remaining: string;
  /** Action names. Defaults: 'Pause', 'Resume', 'Retry', 'Cancel upload', 'Remove' */
  pause: string;
  resume: string;
  retry: string;
  cancel: string;
  remove: string;
  /** Dropzone's title, before its link. Default: 'Drag and drop files, or ' */
  title: string;
  /** The compact Dropzone's. Default: 'Drop files or ' */
  titleCompact: string;
  /** The title's link. Default: 'browse' */
  browse: string;
  /** While files hover. Default: 'Drop to upload' */
  drop: string;
  /** The zone's name for screen readers. Default: 'Upload files' */
  upload: string;
  /** A rejection's close button, with `{message}`. Default: 'Dismiss: {message}' */
  dismiss: string;
  /** The rules line: 'PNG or PDF · up to 10 MB · 5 files max'. Defaults: 'or', 'up to {size}', '{count} files max' */
  or: string;
  upTo: string;
  maxFiles: string;
  /** `image/*`, `video/*` and `audio/*` in the rules line. Defaults: 'Images', 'Videos', 'Audio' */
  images: string;
  videos: string;
  audio: string;
}

/** Pro's Wizard. `cancel` and `step` default to the provider's `cancel` and `steps.step`. */
export interface WizardLabels {
  /** Default: 'Back' */
  back: string;
  /** Default: 'Next' */
  next: string;
  /** Default: 'Finish' */
  finish: string;
  /** Default: 'Skip' */
  skip: string;
  /** Default: 'Cancel' */
  cancel: string;
  /** With `{page}` and `{count}`. Default: 'Step {page} of {count}' */
  step: string;
  /** Default: 'Check this step before going on' */
  invalid: string;
  /** Default: 'Optional' */
  optional: string;
}

/** Pro's ActivityFeed. Its error state reads `queryState`. */
export interface ActivityLabels {
  /** Default: 'Activity' */
  feed: string;
  /** Default: 'Unread' */
  unread: string;
  /** Default: 'Mark all as read' */
  markAllRead: string;
  /** Default: 'Load more' */
  loadMore: string;
  /** Default: 'No activity yet' */
  empty: string;
  /** Default: 'Nothing matches this filter' */
  emptyFiltered: string;
  /** Day headings. Defaults: 'Today', 'Yesterday', 'Tomorrow' */
  today: string;
  yesterday: string;
  tomorrow: string;
}

/** Pro's AppShell: its sidebar, top bar, drawer and pages. AppShell's own `labels` win over these. */
export interface ShellLabels {
  /** The signed-in user's menu, with `{name}`. Default: '{name}, account menu' */
  account: string;
  /** A destination's tooltip with its shortcut: `{label}` and its `{key}`. Default: '{label}  ·  G then {key}' */
  goTo: string;
  /** Default: 'More' */
  more: string;
  /** Default: 'Search' */
  search: string;
  /** Default: 'Search…' */
  searchPlaceholder: string;
  /** The search button's spoken name, with its shortcut. Default: 'Search, Command K' */
  searchShortcut: string;
  /** Default: 'Search  ⌘K' */
  searchTooltip: string;
  /** Default: 'Type a command or search…' */
  commandPlaceholder: string;
  openNavigation: string;
  closeNavigation: string;
  collapseSidebar: string;
  expandSidebar: string;
  resizeSidebar: string;
  favorites: string;
  breadcrumb: string;
  workspaces: string;
  createWorkspace: string;
  /** The switcher's spoken name, with `{name}`. Default: '{name}, switch workspace' */
  switchWorkspace: string;
  /** Under the workspace's name, with `{plan}`. Default: '{plan} plan' */
  plan: string;
  /** The command palette's group of destinations. Default: 'Navigation' */
  navigation: string;
}

/** Pro's CommandPalette and CommandMenu. "Back" is `back` and "Try again" is `retry`. */
export interface CommandLabels {
  /** The palette's spoken name. Default: 'Command menu' */
  menu: string;
  /** Default: 'Type a command or search…' */
  placeholder: string;
  /** The search field's spoken name. Default: 'Search commands' */
  search: string;
  /** The field inside a page of commands, with `{page}`. Default: 'Search {page}' */
  searchIn: string;
  /** The list's spoken name. Default: 'Results' */
  results: string;
  /** The group of commands run last. Default: 'Recent' */
  recent: string;
  /** Default: 'Searching…' */
  searching: string;
  /** Default: 'Couldn’t search right now.' */
  error: string;
  /** No commands at all. Default: 'Nothing here yet' */
  empty: string;
  /** Nothing matches, with `{query}`. Default: 'No results for “{query}”' */
  noResults: string;
  /** Default: 'Try a shorter word, or check the spelling.' */
  noResultsHint: string;
  /** What ↑ ↓ do. Default: 'Navigate' */
  navigate: string;
  /** What ↵ does. Default: 'Select' */
  select: string;
  /** What ↵ does on a command with a page of its own. Default: 'Open' */
  open: string;
}

/** What a screen reader says for the symbols on keys. */
export interface KeyLabels {
  /** ⌘. Default: 'Command' */
  command: string;
  /** ⇧ */
  shift: string;
  /** ⌥ */
  option: string;
  /** ⌃ */
  control: string;
  /** ↵ */
  enter: string;
  /** ⏎ */
  return: string;
  /** ⌫ */
  delete: string;
  /** ⎋ */
  escape: string;
  /** ⇥ */
  tab: string;
  /** ↑ */
  up: string;
  /** ↓ */
  down: string;
  /** ← */
  left: string;
  /** → */
  right: string;
  /** ⇪. Default: 'Caps Lock' */
  capsLock: string;
  /** ␣ */
  space: string;
}

/** Every default word in the library, by component. Give PatineProvider a partial copy in your language. */
/** `{date}` is the date itself and `{text}` what was typed. */
export interface DateFieldLabels {
  /** The button that opens the calendar, for screen readers, before the field's own name. Default: 'Open calendar' */
  open: string;
  /** One letter for each digit still to type. Defaults: 'D', 'M', 'Y', drawn as MM/DD/YYYY in the locale's order */
  pattern: Record<'day' | 'month' | 'year', string>;
  /** Default: '{text} isn’t a date' */
  invalid: string;
  /** Earlier than `minDate`. Default: 'Choose {date} or later' */
  before: string;
  /** Later than `maxDate`. Default: 'Choose {date} or earlier' */
  after: string;
  /** A disabled day. Default: '{date} isn’t available' */
  unavailable: string;
  /** Default: 'The end is before the start' */
  order: string;
  /** A range left with one end. Default: 'A range needs a start and an end' */
  half: string;
  /** A range too short, too long, or over a disabled day. Default: 'Those dates aren’t available' */
  range: string;
}

export interface Labels {
  /** Closes a sheet, dialog, popover or menu. Default: 'Close' */
  close: string;
  /** Default: 'Cancel' */
  cancel: string;
  /** Confirms a picker sheet. Default: 'Done' */
  done: string;
  /** A header's back button. Default: 'Back' */
  back: string;
  /** A bottom sheet's handle when it has `snapPoints`. Default: 'Sheet height' */
  sheetHeight: string;
  /** A retry action after something failed to load or send. Default: 'Try again' */
  retry: string;
  /** Clears a field's value, for screen readers. Default: 'Clear' */
  clear: string;
  /** A picker field with nothing picked. Default: 'Select…' */
  select: string;
  /** A list's search box. Default: 'Search' */
  search: string;
  /** A filtered list with no matches. Default: 'No results' */
  noResults: string;
  /** A searched list whose `loadOptions` failed, next to a `retry` button. Default: 'Couldn’t load results' */
  loadFailed: string;
  /** Default: 'Loading…' */
  loading: string;
  /** Read after a required field's name. Default: 'required' */
  required: string;
  /** The heading over suggested options in a long list. Default: 'Suggested' */
  suggested: string;
  /** The row that adds what was typed. Default: text => `Add "${text}"` */
  create: (text: string) => string;
  /** Default: 'Copy' */
  copy: string;
  /** Default: 'Copied' */
  copied: string;
  /** A toast's close button. Default: 'Close notification' */
  closeNotification: string;
  breadcrumbs: { nav: string; expand: string };
  tabBar: string;
  /** An AppShell's navigation, for screen readers. Default: 'Main navigation' */
  mainNavigation: string;
  /** Default: 'Expand sidebar' */
  expandSidebar: string;
  /** Default: 'Collapse sidebar' */
  collapseSidebar: string;
  /** Opens a phone's drawer. Default: 'Open menu' */
  openMenu: string;
  /** Default: 'Close menu' */
  closeMenu: string;
  /** A phone bar's last tab, when there are more places than fit. Default: 'More' */
  more: string;
  /** ReadMore's button while the text is cut. Default: 'Show more' */
  showMore: string;
  /** ReadMore's button while the text is open. Default: 'Show less' */
  showLess: string;
  /** The link a keyboard reaches first on the web. Default: 'Skip to content' */
  skipToContent: string;
  /** Read after a destination's name when it has a badge: a dot, and a count with `{count}`. Defaults: 'new', '{count} new' */
  badge: { dot: string; count: string };
  /** Kbd's keys, read aloud */
  keys: KeyLabels;
  rating: string;
  otp: string;
  suggestions: string;
  avatar: AvatarLabels;
  alertDialog: { confirm: string; cancel: string };
  table: TableLabels;
  slider: { thumbs: [string, string] };
  emoji: { search: string; empty: string; skinTone: string; categories: Record<EmojiCategoryKey, string> };
  stepper: StepLabels;
  textField: TextFieldLabels;
  searchField: SearchFieldLabels;
  buttonStatus: ButtonStatusLabels;
  tagInput: TagInputLabels;
  signature: SignatureLabels;
  photoCrop: PhotoCropLabels;
  photoField: PhotoFieldLabels;
  signIn: SignInLabels;
  composer: ChatComposerLabels;
  toolCall: ToolCallLabels;
  /** What a screen reader calls an ActionSheet with no title or message. Default: 'Actions' */
  actions: string;
  typingIndicator: TypingLabels;
  /** What a screen reader calls a QRCode without a label. Default: 'QR code' */
  qrCode: string;
  steps: StepsLabels;
  pagination: PaginationLabels;
  sortable: SortableLabels;
  carousel: CarouselLabels;
  lightbox: LightboxLabels;
  duration: Record<'hours' | 'minutes' | 'seconds', string>;
  color: Record<ColorLabelKey, string>;
  /** Read after an `error` set to `true`, which has no message of its own. Default: 'Invalid' */
  invalid: string;
  /** The day's name when `Intl` can't say it. Default: 'Today' */
  today: string;
  /** The Spinner's name for screen readers. Default: 'Loading' */
  spinner: string;
  /** SegmentedControl and ChipGroup's scroll arrows */
  scroll: { left: string; right: string };
  country: { placeholder: string; search: string; all: string; phone: string; code: string };
  language: { placeholder: string; search: string; all: string };
  timeZone: { placeholder: string; search: string; current: string; all: string };
  time: {
    start: string;
    end: string;
    range: string;
    /** The hour, minute, second and AM/PM columns' names for screen readers */
    hour: string;
    minute: string;
    second: string;
    period: string;
    toKeyboard: string;
    toDial: string;
  };
  /** The date wheels' names for screen readers */
  dateColumns: Record<'day' | 'month' | 'year', string>;
  /** A date field that is typed in */
  dateField: DateFieldLabels;
  /** The duration wheels' names for screen readers */
  durationColumns: Record<'hours' | 'minutes' | 'seconds', string>;
  calendar: {
    previous: string;
    next: string;
    expand: string;
    collapse: string;
    presets: string;
    today: string;
    yesterday: string;
    last7Days: string;
    last30Days: string;
    thisMonth: string;
    lastMonth: string;
  };
  /** Patine Pro's words (English defaults in Pro) */
  queryState?: Partial<QueryStateLabels>;
  dataTable?: Partial<DataTableLabels>;
  upload?: Partial<UploadLabels>;
  wizard?: Partial<WizardLabels>;
  activity?: Partial<ActivityLabels>;
  shell?: Partial<ShellLabels>;
  command?: Partial<CommandLabels>;
}

export type EmojiCategoryKey =
  'recent' | 'search' | 'smileys' | 'people' | 'animals' | 'food' | 'travel' | 'activities' | 'objects' | 'symbols' | 'flags';

export type ColorLabelKey = 'hue' | 'saturation' | 'brightness' | 'opacity' | 'hex' | 'copy' | 'copied' | 'eyedropper';
