import {
  AvatarGroup,
  Badge,
  BottomTabBar,
  Box,
  Breadcrumbs,
  ChatStatus,
  CheckboxGroup,
  CopyButton,
  DescriptionList,
  Fab,
  Grid,
  Image,
  Kbd,
  Link,
  NumberField,
  Pagination,
  SearchField,
  Stat,
  Stepper,
  SuggestionChips,
  Table,
  Text,
  ToggleButton,
  ToggleGroup,
  ToolCall,
  TypingIndicator,
} from 'patine-ui';

import type { IconName } from '@patine-ui/icons';
import { Icon } from '@patine-ui/icons';
import type { PlaygroundConfig, PlaygroundControl, PlaygroundKey } from './catalog.types';
import { AppShellDemo } from './components/AppShellDemo';
import { ButtonGroupDemo } from './components/ButtonGroupDemo';

/** An icon drawn in the color its owner hands it: a tab's label color, a FAB's on-fill color. */
const tabIcon =
  (name: IconName) =>
  ({ color }: { color: string }) => <Icon name={name} color={color} />;

const CATEGORIES: { label: string; icon: IconName }[] = [
  { label: 'Shoes', icon: 'tag' },
  { label: 'Bags', icon: 'bag' },
  { label: 'Gifts', icon: 'gift' },
  { label: 'Coffee', icon: 'coffee' },
  { label: 'Books', icon: 'book' },
  { label: 'Music', icon: 'music' },
];

const DISABLED = { prop: 'disabled', options: [false, true] } as const;
// Typed on its own: two controls with differently keyed `values` in one array widen to a union TypeScript rejects.
const ASPECT_RATIO: PlaygroundControl = {
  prop: 'aspectRatio',
  options: ['4:3', '1:1', '16:9'],
  default: null,
  values: {
    '4:3': { live: 4 / 3, code: '4 / 3' },
    '1:1': { live: 1, code: '1' },
    '16:9': { live: 16 / 9, code: '16 / 9' },
  },
};

/** Playgrounds of the layout, primitive and newer components, merged into PLAYGROUNDS. */
export const EXTRA_PLAYGROUNDS = {
  box: {
    name: 'Box',
    component: Box,
    children: <Text>Free shipping on orders over $50</Text>,
    controls: [
      { prop: 'padding', options: ['lg', 'none', 'xs', 'sm', 'md', 'xl'], unset: 'none', default: null },
      { prop: 'background', options: ['surface', 'none', 'primaryMuted', 'background'], unset: 'none', default: null },
      { prop: 'radius', options: ['md', 'none', 'sm', 'lg', 'full'], unset: 'none', default: null },
      { prop: 'border', options: [false, true] },
      { prop: 'shadow', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'], unset: 'none' },
    ],
  },
  grid: {
    name: 'Grid',
    component: Grid,
    props: { style: { width: 360, maxWidth: '100%' } },
    children: CATEGORIES.map(({ label, icon }) => (
      <Box key={label} padding="md" background="primaryMuted" radius="md" align="center" gap="xs">
        <Icon name={icon} color="primary" />
        <Text>{label}</Text>
      </Box>
    )),
    controls: [
      { prop: 'columns', options: [2, 1, 3, 4] },
      { prop: 'gap', options: ['md', 'xs', 'sm', 'lg', 'xl'] },
    ],
  },
  toggleButton: {
    name: 'ToggleButton',
    component: ToggleButton,
    children: 'Starred',
    props: { defaultPressed: true },
    code: 'defaultPressed',
    controls: [{ prop: 'variant', options: ['default', 'outline'] }, { prop: 'size', options: ['default', 'sm', 'lg'] }, DISABLED],
  },
  toggleGroup: {
    name: 'ToggleGroup',
    component: ToggleGroup,
    props: {
      type: 'single',
      'aria-label': 'Alignment',
      items: [
        { value: 'left', label: 'Left' },
        { value: 'center', label: 'Center' },
        { value: 'right', label: 'Right' },
      ],
    },
    value: 'center',
    code: 'type="single" items={alignments} value={align} onValueChange={setAlign}',
    controls: [
      { prop: 'variant', options: ['default', 'outline'] },
      { prop: 'size', options: ['default', 'sm', 'lg'] },
      { prop: 'attached', options: [false, true] },
      { prop: 'orientation', options: ['horizontal', 'vertical'] },
      DISABLED,
    ],
  },
  buttonGroup: {
    name: 'ButtonGroup',
    component: ButtonGroupDemo,
    props: { 'aria-label': 'Pages' },
    code: 'aria-label="Pages"',
    controls: [
      { prop: 'variant', options: ['outline', 'default', 'secondary', 'ghost'], default: null },
      { prop: 'size', options: ['default', 'sm', 'lg'], default: null },
      { prop: 'orientation', options: ['horizontal', 'vertical'] },
    ],
  },
  numberField: {
    name: 'NumberField',
    component: NumberField,
    props: { label: 'Quantity', style: { width: 280, maxWidth: '100%' } },
    value: 1,
    code: 'label="Quantity" value={quantity} onValueChange={setQuantity}',
    controls: [
      { prop: 'min', options: ['none', 0, 1], unset: 'none', default: null, initial: 0 },
      { prop: 'max', options: ['none', 10, 99], unset: 'none', default: null, initial: 10 },
      { prop: 'step', options: [1, 0.5, 5] },
      { prop: 'hideButtons', options: [false, true] },
      DISABLED,
    ],
  },
  stepper: {
    name: 'Stepper',
    component: Stepper,
    props: { 'aria-label': 'Guests', min: 0, max: 10 },
    value: 2,
    code: 'aria-label="Guests" min={0} max={10} value={guests} onValueChange={setGuests}',
    controls: [
      { prop: 'showValue', options: ['auto', true, false], unset: 'auto' },
      { prop: 'step', options: [1, 2, 5] },
      {
        prop: 'lastStep',
        options: ['none', 'trash'],
        unset: 'none',
        values: {
          trash: {
            live: { icon: <Icon name="trash" size="sm" />, label: 'Remove the guests' },
            code: '{ icon: <Icon name="trash" size="sm" />, label: "Remove the guests" }',
          },
        },
      },
      DISABLED,
    ],
  },
  searchField: {
    name: 'SearchField',
    component: SearchField,
    props: { style: { width: 340, maxWidth: '100%' } },
    value: '',
    code: 'value={query} onValueChange={setQuery}',
    controls: [
      { prop: 'placeholder', options: ['Search', 'Search contacts'] },
      { prop: 'onCancel', options: ['none', 'set'], unset: 'none', values: { set: { live: () => {}, code: 'closeSearch' } } },
      DISABLED,
    ],
  },
  checkboxGroup: {
    name: 'CheckboxGroup',
    component: CheckboxGroup,
    props: {
      'aria-label': 'Toppings',
      options: [
        { value: 'cheese', label: 'Extra cheese' },
        { value: 'olives', label: 'Olives' },
        { value: 'basil', label: 'Fresh basil' },
        { value: 'chili', label: 'Chili flakes' },
      ],
    },
    value: ['cheese', 'basil'],
    code: 'options={toppings} value={toppings} onValueChange={setToppings}',
    controls: [
      { prop: 'selectAllLabel', options: ['none', 'All toppings'], unset: 'none', default: null },
      { prop: 'orientation', options: ['vertical', 'horizontal'] },
      { prop: 'controlPosition', options: ['start', 'end'] },
      DISABLED,
    ],
  },
  appShell: {
    name: 'AppShell',
    component: AppShellDemo,
    wide: true,
    code: 'nav={nav} value={route} onValueChange={go} sidebarHeader={<Brand />} sidebarFooter={<Account />}',
    controls: [
      { prop: 'form', options: ['auto', 'sidebar', 'rail', 'bar'], unset: 'auto' },
      { prop: 'collapsible', options: ['icon', 'offcanvas', 'none'] },
      { prop: 'side', options: ['start', 'end'] },
      { prop: 'hideNavigation', options: [false, 'bar', true] },
    ],
  },
  breadcrumbs: {
    name: 'Breadcrumbs',
    component: Breadcrumbs,
    props: {
      items: [
        { label: 'Home', onPress: () => {} },
        { label: 'Projects', onPress: () => {} },
        { label: 'Patine', onPress: () => {} },
        { label: 'Settings', onPress: () => {} },
        { label: 'Billing' },
      ],
    },
    code: 'items={path}',
    controls: [{ prop: 'maxItems', options: ['none', 3, 4], unset: 'none', default: null }],
  },
  pagination: {
    name: 'Pagination',
    component: Pagination,
    props: { pageCount: 20 },
    value: 6,
    changeProp: 'onPageChange',
    code: 'pageCount={20} page={page} onPageChange={setPage}',
    controls: [
      { prop: 'variant', options: ['numbers', 'compact'] },
      { prop: 'siblingCount', options: [1, 0, 2] },
      { prop: 'iconOnly', options: [false, true] },
      {
        prop: 'labels',
        options: ['none', 'french'],
        unset: 'none',
        values: {
          french: {
            live: { previous: 'Précédent', next: 'Suivant' },
            code: "{{ previous: 'Précédent', next: 'Suivant' }}",
          },
        },
      },
      DISABLED,
    ],
  },
  bottomTabBar: {
    name: 'BottomTabBar',
    component: BottomTabBar,
    props: {
      style: { width: 360, maxWidth: '100%' },
      items: [
        { value: 'home', label: 'Home', icon: tabIcon('home') },
        { value: 'search', label: 'Search', icon: tabIcon('search') },
        { value: 'inbox', label: 'Inbox', badge: 3, icon: tabIcon('inbox') },
        { value: 'profile', label: 'Profile', badge: true, icon: tabIcon('user') },
      ],
    },
    value: 'home',
    code: 'items={tabs} value={tab} onValueChange={setTab}',
    controls: [{ prop: 'bottomInset', options: [0, 34] }],
  },
  kbd: {
    name: 'Kbd',
    component: Kbd,
    props: { keys: ['⌘', 'K'] },
    code: "keys={['⌘', 'K']}",
    controls: [
      { prop: 'size', options: ['md', 'sm'] },
      { prop: 'separator', options: ['none', '+'], unset: 'none' },
    ],
  },
  stat: {
    name: 'Stat',
    component: Stat,
    props: { label: 'Revenue', value: '$48,210', description: 'vs last month' },
    code: 'label="Revenue" value="$48,210" description="vs last month"',
    controls: [
      { prop: 'change', options: ['+12.5%', '-3.2%', '0%', 'none'], unset: 'none', default: null },
      { prop: 'invertTrend', options: [false, true] },
    ],
  },
  descriptionList: {
    name: 'DescriptionList',
    component: DescriptionList,
    props: {
      style: { width: 360, maxWidth: '100%' },
      items: [
        { term: 'Model', details: 'iPhone 17 Pro' },
        { term: 'Storage', details: '256 GB' },
        { term: 'Status', details: <Badge variant="success">Active</Badge> },
        { term: 'Serial number', details: 'F2LZK0X9N7' },
      ],
    },
    code: 'items={details}',
    controls: [
      { prop: 'orientation', options: ['auto', 'horizontal', 'vertical'], unset: 'auto' },
      { prop: 'dividers', options: [true, false] },
    ],
  },
  table: {
    name: 'Table',
    component: Table,
    props: {
      style: { width: 440, maxWidth: '100%' },
      columns: [
        { key: 'name', title: 'Name', flex: 2, sortable: true },
        { key: 'role', title: 'Role', flex: 2 },
        { key: 'tasks', title: 'Tasks', align: 'end', width: 76, sortable: true },
      ],
      data: [
        { id: '1', name: 'Sofia Rossi', role: 'Designer', tasks: 12 },
        { id: '2', name: 'Daniel Okafor', role: 'Engineer', tasks: 31 },
        { id: '3', name: 'Ana Pérez', role: 'PM', tasks: 7 },
        { id: '4', name: 'Noah Kim', role: 'Engineer', tasks: 18 },
      ],
    },
    code: 'columns={columns} data={people}',
    controls: [
      { prop: 'selectable', options: [false, true] },
      { prop: 'striped', options: [false, true] },
      { prop: 'loading', options: [false, true] },
      { prop: 'maxHeight', options: ['none', 160], unset: 'none' },
    ],
  },
  avatarGroup: {
    name: 'AvatarGroup',
    component: AvatarGroup,
    props: {
      avatars: ['Sofia Rossi', 'Daniel Okafor', 'Ana Pérez', 'Noah Kim', 'Priya Raman', 'Sven Larsen'].map((name) => ({ name })),
    },
    code: 'avatars={members}',
    controls: [
      { prop: 'max', options: [4, 'none', 3, 6], unset: 'none', default: null },
      { prop: 'size', options: ['md', 'sm', 'lg'] },
      { prop: 'shape', options: ['circle', 'square'] },
    ],
  },
  link: {
    name: 'Link',
    component: Link,
    children: 'Read the docs',
    props: { href: 'https://patine.dev' },
    code: 'href="https://patine.dev"',
    controls: [
      { prop: 'underline', options: ['auto', 'always', 'hover', 'none'], unset: 'auto' },
      { prop: 'external', options: [false, true] },
      DISABLED,
    ],
  },
  fab: {
    name: 'Fab',
    component: Fab,
    props: { icon: tabIcon('edit'), 'aria-label': 'Compose', style: { alignSelf: 'center' } },
    code: 'icon={({ color }) => <Icon name="edit" color={color} />} aria-label="Compose"',
    controls: [
      { prop: 'label', options: ['none', 'Compose'], unset: 'none', default: null },
      { prop: 'size', options: ['md', 'sm', 'lg'] },
      DISABLED,
    ],
  },
  copyButton: {
    name: 'CopyButton',
    component: CopyButton,
    props: { value: 'npm i patine-ui' },
    code: 'value="npm i patine-ui"',
    controls: [
      { prop: 'label', options: ['none', 'Copy command'], unset: 'none', default: null },
      { prop: 'variant', options: ['ghost', 'outline', 'secondary', 'default'] },
    ],
  },
  image: {
    name: 'Image',
    component: Image,
    props: { alt: 'A mountain lake at dawn', style: { width: 320, maxWidth: '100%' } },
    code: 'alt="A mountain lake at dawn"',
    controls: [
      {
        prop: 'src',
        options: ['photo', 'broken', 'none'],
        default: null,
        unset: 'none',
        values: {
          photo: { live: 'https://patine.dev/photos/mountain-lake.webp', code: 'post.imageUrl' },
          broken: { live: 'https://invalid.example/404.png', code: "'https://invalid.example/404.png'" },
        },
      },
      ASPECT_RATIO,
      { prop: 'fit', options: ['cover', 'contain'] },
      { prop: 'radius', options: ['auto', 'sm', 'lg', 'full', 0], unset: 'auto' },
    ],
  },
  typingIndicator: {
    name: 'TypingIndicator',
    component: TypingIndicator,
    controls: [{ prop: 'name', options: ['none', 'Maya'], unset: 'none', default: null }],
  },
  toolCall: {
    name: 'ToolCall',
    component: ToolCall,
    props: { name: 'search_docs', args: '"qr code"', style: { width: 320, maxWidth: '100%' } },
    code: 'name="search_docs" args={\'"qr code"\'}',
    controls: [
      { prop: 'status', options: ['running', 'waiting', 'done', 'error'], initial: 'done' },
      { prop: 'result', options: ['3 pages found', 'none'], unset: 'none', default: null },
      { prop: 'meta', options: ['0.4 s', 'none'], unset: 'none', default: null },
    ],
  },
  chatStatus: {
    name: 'ChatStatus',
    component: ChatStatus,
    props: { title: 'Connected to patine', style: { width: 320, maxWidth: '100%' } },
    code: 'title="Connected to patine"',
    controls: [{ prop: 'description', options: ['5 tools', 'none'], unset: 'none', default: null }],
  },
  suggestionChips: {
    name: 'SuggestionChips',
    component: SuggestionChips,
    props: {
      suggestions: ['Track my order', 'Change the address', 'Talk to a person'],
      onPress: () => {},
      style: { width: 360, maxWidth: '100%' },
    },
    code: 'suggestions={replies} onPress={send}',
    controls: [DISABLED],
  },
} satisfies Partial<Record<PlaygroundKey, PlaygroundConfig>>;
