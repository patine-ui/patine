// The screens `get_recipe` gives: whole files, in src/recipes/, that an agent starts from instead of from nothing. Each one is type
// checked, put through `check` and drawn on a phone and on a desktop by recipes.test.js, so what it teaches works in this release.
const fs = require('node:fs');
const path = require('node:path');

const FOLDER = path.join(__dirname, 'recipes');

/** `words`: what people call it. `asks`: what to settle before writing. `keeps`: what must survive when it's changed. */
const RECIPES = [
  {
    key: 'app',
    title: 'The root: providers, theme and navigation',
    words: 'root layout provider navigation tabs tab bar sidebar shell start new app setup theme dark mode',
    asks: 'The 2 to 5 places of the app, and the brand color (make_theme).',
    keeps: [
      'One PatineProvider, one Toaster, last. Without the Toaster every toast() is silent.',
      'A Box with `background="background"` under everything: without it dark mode puts light text on a white window.',
      'One `nav` for all sizes. AppShell picks the bar, the rail or the sidebar.',
    ],
  },
  {
    key: 'settings',
    title: 'Settings',
    words: 'settings preferences account profile options notifications appearance dark mode sign out logout',
    asks: 'What each row changes, and where that is kept.',
    keeps: [
      'Appearance changes `colorScheme` on PatineProvider. A dark mode switch nobody reads is a dead control.',
      'Every row does its thing: opens, edits, links or switches. A row that only shows a toast is not done; leave it out.',
      'A setting that depends on another is disabled with it, and the footer says why.',
      'Sign out and delete are apart from the rest, and ask first.',
      'On a wide window, who they are and how it looks stand beside the rest: one column in the middle is a phone screen.',
    ],
  },
  {
    key: 'list',
    title: 'A list of things, in every state',
    words: 'list feed items search filter loading empty error retry offline swipe delete undo rows home inbox tasks todo notes orders',
    asks: 'What a row must say so that people pick the right one, and what to do when there is none.',
    keeps: [
      'Five states: loading, failed, empty, nothing found, and the rows. Each says something else.',
      'Deleting is undone from the toast, not confirmed before.',
      'Over about 50 rows, use VirtualList with ListItem rows.',
      'What a swipe does can be done another way too, such as in the screen the row opens.',
    ],
  },
  {
    key: 'detail',
    title: 'One thing in full',
    words: 'detail product place recipe article event profile page item view photo listing',
    asks: 'The one action this screen exists for, and the 3 facts people check before it.',
    keeps: [
      'One main button, always in reach, with the price or the fact it depends on beside it.',
      'Words start at the leading edge. Only a very short screen is centered.',
      'From 840 wide the picture stands beside the words.',
    ],
  },
  {
    key: 'booking',
    title: 'Book a day and a time',
    words: 'book booking reserve reservation appointment slot table restaurant schedule calendar visit class salon doctor',
    asks: 'What there is to choose besides the day and the time, and who knows which times are free.',
    keeps: [
      'The day and the time are picked by touching them. No closed select, and no time typed by hand.',
      'What they chose is the largest thing on the screen, and changes with every touch.',
      'A full time stays in its place, disabled. Another day lets the old time go.',
      'Name and phone come after the time. The button says what it books.',
    ],
  },
  {
    key: 'form',
    title: 'A form: make or change something',
    words: 'form create new add edit fields validation save submit input unsaved keyboard',
    asks: 'What can be left out. Each field costs people.',
    keeps: [
      'Labels stay in view; a placeholder is not a label.',
      'Errors come after the first try, under their field, and say what to do. They go as soon as it is right.',
      'The button shows the request: pending, success, error. The words stay in the form when it fails.',
      'Leaving with changes asks first.',
    ],
  },
  {
    key: 'sign-in',
    title: 'Sign in with a code',
    words: 'sign in login log in register signup sign up auth password email otp code verification',
    asks: 'Which ways in the server has. With passwords: TextField with `secureTextEntry`, `autoComplete="current-password"`, and allow paste.',
    keeps: [
      'Email first, code second, and a way back to fix the address.',
      'Wrong code, no connection and a bad address each have their own words.',
      '`autoComplete`, `keyboardType` and a code field the phone can fill by itself.',
    ],
  },
  {
    key: 'onboarding',
    title: 'Onboarding that asks something',
    words: 'onboarding welcome intro first run tour walkthrough questions personalize getting started',
    asks: 'What you need to know to make the first real screen better. If nothing, have no onboarding.',
    keeps: [
      'Each answer changes something, and the page says what. Use the answers where `onDone` gets them.',
      'Skip is there from the first page.',
      'No pages of an icon in a circle over a slogan.',
    ],
  },
  {
    key: 'paywall',
    title: 'A paywall that is honest',
    words: 'paywall subscription subscribe premium pro upgrade plans pricing purchase trial restore billing',
    asks: 'The plans as the store gives them (for example with expo-iap or RevenueCat). Never type a price into the code.',
    keeps: [
      'Close is visible from the start.',
      'The full price, the period and the day a trial ends are next to the button.',
      'Restore, Terms and Privacy are there: the App Store asks for them.',
      'Success is said only after the store said it.',
    ],
  },
  {
    key: 'chat',
    title: 'Conversations and one thread',
    words: 'chat messages messaging conversation dm inbox thread support assistant ai bot',
    asks: 'Whether people or an assistant answer. For an assistant: `variant="plain"`, `streaming`, and `onStop` on the composer.',
    keeps: [
      'From 840 wide, both panes. Under it, one at a time with a way back.',
      'Messages that were already there have `appear={false}`; only a new one moves.',
      'A sent bubble shows at once, and says "Not sent" with a retry when it failed.',
    ],
  },
  {
    key: 'dashboard',
    title: 'Figures at a glance',
    words: 'dashboard overview analytics stats statistics metrics kpi report table sales admin finance fitness progress',
    asks: 'The one question the screen answers, and what each figure is compared with.',
    keeps: [
      'Three or four figures, each with its change and "than what". Every figure follows the period.',
      '`invertTrend` where more is worse.',
      'Numbers at the end of their column, in tabular figures.',
    ],
  },
  {
    key: 'checkout',
    title: 'Cart and pay',
    words: 'checkout cart order basket payment pay buy shop total quantity shipping',
    asks: 'What the total is made of, and what the server charges: it has the last word.',
    keeps: [
      'Money in cents, formatted with Intl.',
      'The button says the amount. A refused card says that nothing was charged.',
      'Card numbers go into the payment provider’s own sheet, never into a TextField.',
    ],
  },
];

const readRecipe = ({ key }) => fs.readFileSync(path.join(FOLDER, `${key}.tsx`), 'utf8').trim();

const wordsOf = (value) =>
  value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1);

/** The recipe for a screen in plain words, or null: "log in page" is `sign-in`. */
const findRecipe = (asked) => {
  const wanted = String(asked ?? '')
    .trim()
    .toLowerCase();
  const named = RECIPES.find(({ key }) => key === wanted.replace(/\s+/g, '-'));
  if (named) return named;
  const terms = wordsOf(wanted);
  const scored = RECIPES.map((recipe) => {
    const words = wordsOf(`${recipe.key} ${recipe.words}`);
    // The first words of a list say most what the screen is.
    const score = terms.reduce((sum, term) => {
      const at = words.findIndex((word) => word === term || (term.length > 3 && word === term.replace(/s$/, '')));
      return at === -1 ? sum : sum + 1 + 1 / (at + 1);
    }, 0);
    return {
      recipe,
      score,
    };
  }).sort((a, b) => b.score - a.score);
  return scored[0].score > 0 ? scored[0].recipe : null;
};

const listRecipes = () => RECIPES.map(({ key, title }) => `- ${key}: ${title}`).join('\n');

const recipeAnswer = (recipe) => `# ${recipe.title}

First, the theme: a new app whose PatineProvider has no \`theme\` gets one before this screen, from make_theme. Use the brand color you were given, or choose one that suits the app, go on, and say which at the end. An app that already has screens keeps its look: offer it instead.

Settle first: ${recipe.asks}

Keep, whatever else you change:
${recipe.keeps.map((line) => `- ${line}`).join('\n')}

\`\`\`tsx title="${recipe.key}.tsx"
${readRecipe(recipe)}
\`\`\`

It's a starting point: replace the sample data and words with the app's own, take out what the app doesn't need, and pass real work into the \`on…\` props. Keep its wide layout. The look comes from the theme, not from styles here. It needs react-native-safe-area-context, which Expo Router brings. Then run check.`;

module.exports = {
  FOLDER,
  RECIPES,
  findRecipe,
  listRecipes,
  recipeAnswer,
};
