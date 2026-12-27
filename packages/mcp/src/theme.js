// `make_theme`: a whole Patine theme from one brand color, light and dark. The neutrals lean toward the brand in OKLCH, where equal
// steps look equal, and every pair people read is moved until it passes WCAG 2.2, so an agent has nothing to guess or to measure.
// Pure, so it's testable: theme.test.js puts the result through the library's own types and contrast.

/** WCAG 2.2: text (1.4.3), and the edge of a control that has to be seen (1.4.11). */
const TEXT = 4.5;
const EDGE = 3;
/** Under this a fill hardly shows on the page: a lime or yellow brand goes on an ink button instead. */
const SEEN = 2;
/** Danger is red in every theme: a brand this near to it in hue makes Delete look like Save. */
const RED = { from: 10, to: 45, chroma: 0.1 };

/** What a mood changes: how much of the brand is in the greys, the corners, and how a press springs back. */
const MOODS = {
  calm: {
    about: 'soft corners, greys with a trace of the brand, an even spring',
    tint: 0.006,
    radius: { sm: 12, md: 16, lg: 24, sheet: 32 },
  },
  crisp: {
    about: 'small corners, plain greys and a tight spring, for tools and money',
    tint: 0.002,
    radius: { sm: 4, md: 8, lg: 12, sheet: 16 },
    bounce: { mass: 1, stiffness: 380, damping: 32 },
  },
  warm: {
    about: 'an off-white page and warm greys, for food, craft and reading',
    tint: 0.012,
    hue: 75,
    page: 0.985,
    radius: { sm: 10, md: 14, lg: 20, sheet: 28 },
  },
  playful: {
    about: 'round corners, more of the brand in the greys and a loose spring, for games, kids and habits',
    tint: 0.016,
    radius: { sm: 16, md: 22, lg: 32, sheet: 40 },
    bounce: { mass: 1, stiffness: 240, damping: 13 },
  },
};

const toLinear = (part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);
const toGamma = (part) => (part <= 0.0031308 ? part * 12.92 : 1.055 * part ** (1 / 2.4) - 0.055);

/** `#RGB` or `#RRGGBB`, with or without the #, as three parts from 0 to 1; null for anything else. */
const readHex = (value) => {
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(value ?? '').trim())?.[1];
  if (!hex) return null;
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  return [0, 2, 4].map((at) => Number.parseInt(full.slice(at, at + 2), 16) / 255);
};
const writeHex = (rgb) =>
  `#${rgb
    .map((part) =>
      Math.round(Math.min(1, Math.max(0, part)) * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')
    .toUpperCase()}`;

// The matrices are Björn Ottosson's: https://bottosson.github.io/posts/oklab/
const toOklch = (hex) => {
  const [r, g, b] = readHex(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(x, y),
    h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360,
  };
};
const toRgb = ({ l: light, c, h }) => {
  const x = c * Math.cos((h * Math.PI) / 180);
  const y = c * Math.sin((h * Math.PI) / 180);
  const l = (light + 0.3963377774 * x + 0.2158037573 * y) ** 3;
  const m = (light - 0.1055613458 * x - 0.0638541728 * y) ** 3;
  const s = (light - 0.0894841775 * x - 1.291485548 * y) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
};
/** An OKLCH color on a screen: one sRGB can't show gives up colorfulness, never its hue or lightness. */
const fromOklch = (color) => {
  let { c } = color;
  let rgb = toRgb(color);
  while (c > 0.001 && rgb.some((part) => part < -0.0005 || part > 1.0005)) {
    c -= 0.002;
    rgb = toRgb({ ...color, c });
  }
  return writeHex(rgb.map((part) => toGamma(Math.min(1, Math.max(0, part)))));
};

const luminance = (hex) => {
  const [r, g, b] = readHex(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** WCAG contrast of two solid colors, 1 to 21. */
const contrast = (a, b) => {
  const [one, two] = [luminance(a), luminance(b)];
  return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
};

/** A color moved lighter or darker, a hundredth at a time, until it reads at `ratio` on every one of `grounds`. */
const until = (color, grounds, ratio, step) => {
  let { l } = color;
  let hex = fromOklch(color);
  while (l > 0 && l < 1 && grounds.some((ground) => contrast(hex, ground) < ratio)) {
    l += step;
    hex = fromOklch({ ...color, l: Math.min(1, Math.max(0, l)) });
  }
  return hex;
};

const alpha = (hex, amount) =>
  `rgba(${readHex(hex)
    .map((part) => Math.round(part * 255))
    .join(',')},${amount})`;

const colorsFor = (brand, mood, dark) => {
  const from = toOklch(brand);
  // A grey brand has no hue to lean to.
  const tint = from.c < 0.02 && mood.hue === undefined ? 0 : mood.tint;
  const grey = (l, more = 1) => ({
    l,
    c: tint * more,
    h: mood.hue ?? from.h,
  });
  const step = dark ? 0.01 : -0.01;

  const background = fromOklch(dark ? grey(0.145) : mood.page ? grey(mood.page, 0.6) : { l: 1, c: 0, h: 0 });
  const surface = fromOklch(grey(dark ? 0.19 : mood.page ? mood.page - 0.03 : 0.965));
  const sheet = fromOklch(dark ? grey(0.225) : mood.page ? grey(0.995, 0.3) : { l: 1, c: 0, h: 0 });
  const fill = fromOklch(grey(dark ? 0.285 : mood.page ? mood.page - 0.07 : 0.92, 1.3));
  const text = fromOklch(grey(dark ? 0.965 : 0.18, dark ? 0.5 : 1.5));
  const pages = [background, surface, sheet];

  const shows = contrast(brand, background);
  const inkButton = !dark && shows < SEEN;
  const primary = inkButton ? text : dark && shows < TEXT ? until(from, pages, TEXT, step) : writeHex(readHex(brand));
  const ink = fromOklch(grey(0.16));
  const onPrimary = inkButton
    ? writeHex(readHex(brand))
    : ['#FFFFFF', ink].reduce((best, each) => (contrast(each, primary) > contrast(best, primary) ? each : best));
  return {
    background,
    surface,
    sheet,
    fill,
    text,
    textSecondary: until(grey(dark ? 0.7 : 0.53, 2), [...pages, fill], TEXT, step),
    textDisabled: fromOklch(grey(dark ? 0.45 : 0.77, 1.5)),
    primary,
    // White on a mid-tone brand is what people expect to see, and it's right as soon as it reads.
    onPrimary: !inkButton && contrast('#FFFFFF', primary) >= TEXT ? '#FFFFFF' : onPrimary,
    primaryText: until(toOklch(inkButton ? text : primary), [...pages, fill], TEXT, step),
    primaryMuted: alpha(primary, dark ? 0.18 : 0.1),
    border: alpha(text, dark ? 0.1 : 0.09),
    outline: until(grey(dark ? 0.55 : 0.62, 1.5), pages, EDGE, step),
  };
};

const isRed = (brand) => {
  const { c, h } = toOklch(brand);
  return c > RED.chroma && h >= RED.from && h <= RED.to;
};

/** The theme as `PatineProvider` takes it: `{ theme, darkTheme }`. Throws on a color it can't read. */
const makeTheme = (brand, moodName = 'calm') => {
  if (!readHex(brand)) throw new Error(`Give the brand color as a hex, like "#2F5BEA". "${brand}" isn't one.`);
  const mood = MOODS[moodName];
  if (!mood) throw new Error(`No mood "${moodName}". There are: ${Object.keys(MOODS).join(', ')}.`);
  const shape = {
    radius: mood.radius,
    ...(mood.bounce && { motion: { springs: { bounce: mood.bounce } } }),
  };
  return {
    theme: {
      colors: colorsFor(brand, mood, false),
      ...shape,
    },
    darkTheme: {
      colors: colorsFor(brand, mood, true),
      ...shape,
    },
  };
};

/** The pairs people read or have to see, with what each needs. */
const PAIRS = [
  ['text', 'background', TEXT],
  ['textSecondary', 'surface', TEXT],
  ['onPrimary', 'primary', TEXT],
  ['primaryText', 'surface', TEXT],
  ['outline', 'background', EDGE],
];

const source = (value, indent = '') => {
  if (typeof value !== 'object') return typeof value === 'string' ? `'${value}'` : String(value);
  const inner = `${indent}  `;
  return `{\n${Object.entries(value)
    .map(([key, each]) => `${inner}${key}: ${source(each, inner)},`)
    .join('\n')}\n${indent}}`;
};

/** What the tool answers: the file to write, how to use it, the measured contrasts, and what to look out for. */
const themeAnswer = (brand, moodName = 'calm') => {
  const made = makeTheme(brand, moodName);
  const name = writeHex(readHex(brand));
  const { radius, motion } = made.theme;
  const shared = { radius, ...(motion && { motion }) };
  const file = [
    "import type { PatineProviderProps } from 'patine-ui/core';",
    '',
    `const shape = ${source(shared)};`,
    '',
    `export const theme: PatineProviderProps['theme'] = {\n  colors: ${source(made.theme.colors, '  ')},\n  ...shape,\n};`,
    '',
    `export const darkTheme: PatineProviderProps['darkTheme'] = {\n  colors: ${source(made.darkTheme.colors, '  ')},\n  ...shape,\n};`,
  ].join('\n');
  const ratio = (colors, [top, under]) => contrast(colors[top], colors[under]).toFixed(1);
  const notes = [
    made.theme.colors.primary !== name &&
      `${name} is too light to stand on a light page (${contrast(name, made.theme.colors.background).toFixed(1)}:1), so in light mode the buttons are ink with ${name} on them. In dark mode it's the button.`,
    made.darkTheme.colors.primary !== name && `In dark mode ${name} is lifted to ${made.darkTheme.colors.primary}, so it shows there.`,
    made.theme.colors.onPrimary !== '#FFFFFF' &&
      made.theme.colors.primary === name &&
      `Text on the brand is dark: white on ${name} has ${contrast('#FFFFFF', name).toFixed(1)}:1, and text needs 4.5:1.`,
    isRed(name) &&
      'The brand is close to the red of `danger`. Name what a destructive button does ("Delete account"), confirm it with AlertDialog, and never put it beside the main button.',
  ].filter(Boolean);
  return `# A theme from ${name}, ${moodName}: ${MOODS[moodName].about}

\`\`\`ts title="theme.ts"
${file}
\`\`\`

\`\`\`tsx
import { darkTheme, theme } from './theme';

<PatineProvider theme={theme} darkTheme={darkTheme}>{children}</PatineProvider>
\`\`\`

| Pair | Light | Dark | Needs |
| --- | --- | --- | --- |
${PAIRS.map((pair) => `| \`${pair[0]}\` on \`${pair[1]}\` | ${ratio(made.theme.colors, pair)} | ${ratio(made.darkTheme.colors, pair)} | ${pair[2]} |`).join('\n')}
${notes.length > 0 ? `\n${notes.map((note) => `- ${note}`).join('\n')}\n` : ''}
Then leave the components alone: no color, radius or shadow on single ones. Spend the brand on one thing a screen, its main action. A typeface does more for the character than a second color: load one and set \`typography.fonts\` (get_component_docs "Theming"). Other moods: ${Object.keys(
    MOODS
  )
    .filter((each) => each !== moodName)
    .join(', ')}.`;
};

module.exports = {
  MOODS,
  PAIRS,
  contrast,
  makeTheme,
  themeAnswer,
};
