// Draws every answer in light and dark and writes down what happened. A crash is a result here, not a failed test.
const fs = require('node:fs');
const path = require('node:path');
const { createElement } = require('react');
const { render } = require('@testing-library/react-native');
const { PatineProvider } = require('patine-ui');

const RUN = process.env.PATINE_BENCH_RUN;

/** Everything a person or a screen reader gets: the text, and the names, placeholders and values given to controls. */
const wordsIn = (node) => {
  if (node === null || node === undefined) return [];
  if (typeof node === 'string') return [node];
  if (Array.isArray(node)) return node.flatMap(wordsIn);
  const { 'aria-label': label, accessibilityLabel, placeholder, value } = node.props ?? {};
  const own = [label, accessibilityLabel, placeholder, value].filter((word) => typeof word === 'string');
  return [...own, ...wordsIn(node.children)];
};

const draw = async (file, colorScheme) => {
  const module = require(file);
  const Screen = module.default ?? module.Screen;
  if (!Screen) throw new Error('No default export');
  const screen = await render(createElement(PatineProvider, { colorScheme }, createElement(Screen)));
  // Texts split by JSX (`Add {count}`) sit side by side, so they are joined with and without a space.
  const words = wordsIn(screen.toJSON());
  await screen.unmount();
  return `${words.join(' ')}\n${words.join('')}`;
};

it('draws the answers', async () => {
  const errors = jest.spyOn(console, 'error').mockImplementation(() => {});
  const jobs = JSON.parse(fs.readFileSync(path.join(RUN, 'jobs.json'), 'utf8'));
  const results = {};
  for (const { key, file, mustShow } of jobs) {
    try {
      const light = await draw(file, 'light');
      await draw(file, 'dark');
      results[key] = {
        ok: true,
        missing: mustShow.filter((word) => !light.toLowerCase().includes(word.toLowerCase())),
      };
    } catch (error) {
      results[key] = {
        ok: false,
        missing: mustShow,
        error: String(error?.message ?? error).split('\n')[0],
      };
    }
  }
  errors.mockRestore();
  fs.writeFileSync(path.join(RUN, 'render.json'), JSON.stringify(results));
}, 600_000);
