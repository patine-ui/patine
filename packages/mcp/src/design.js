// `get_design_guide`: the design skills of this repo (skills/<name>/), one topic at a time, for an agent that has the server and not
// the skills. There is one copy of the words: the release puts the folder in the package, and in the repo it's read where it is.
const fs = require('node:fs');
const path = require('node:path');

const SKILLS = [path.join(__dirname, '../skills'), path.join(__dirname, '../../../skills')].find((folder) => fs.existsSync(folder));

/** Topic, its skill, and what it answers. */
const TOPICS = {
  look: ['not-generic-ui', 'make it look designed rather than generated'],
  motion: ['app-motion', 'what moves, how long, which spring, gestures, reduce motion'],
  layout: ['adaptive-layout', 'phone, tablet, desktop, safe areas, keyboard'],
  color: ['color-and-dark-mode', 'palettes, contrast, dark mode'],
  type: ['type-and-spacing', 'sizes, weights, spacing, hierarchy'],
  accessibility: ['app-accessibility', 'names, roles, focus, targets, text size'],
  forms: ['app-forms', 'labels, keyboards, errors, saving'],
  states: ['app-states-and-copy', 'loading, empty, error, offline, and the words'],
};

/** A skill's body: what a client reads at the top of the file says nothing to someone who already chose the topic. */
const bodyOf = (name) => {
  const file = path.join(SKILLS, name, 'SKILL.md');
  return fs
    .readFileSync(file, 'utf8')
    .replace(/^---\n[\s\S]*?\n---\n+/, '')
    .trim();
};

const referencesOf = (name) => {
  const folder = path.join(SKILLS, name, 'references');
  return fs.existsSync(folder) ? fs.readdirSync(folder).filter((file) => file.endsWith('.md')) : [];
};

/** The guide of a topic, or one of its references by file name; null when there's no such topic or file. */
const designGuide = (topic, reference) => {
  const name = Object.hasOwn(TOPICS, topic) ? TOPICS[topic][0] : undefined;
  if (!name) return null;
  const files = referencesOf(name);
  if (reference) {
    const file = files.find((each) => each === `${reference.replace(/^references\/|\.md$/g, '')}.md`);
    return file ? fs.readFileSync(path.join(SKILLS, name, 'references', file), 'utf8').trim() : null;
  }
  const more = files.length > 0 ? `\n\nA link to references/<name>.md opens here with { "topic": "${topic}", "reference": "<name>" }.` : '';
  return `${bodyOf(name)}${more}`;
};

const listTopics = () =>
  Object.entries(TOPICS)
    .map(([topic, [, about]]) => `- ${topic}: ${about}`)
    .join('\n');

module.exports = {
  SKILLS,
  TOPICS,
  designGuide,
  listTopics,
};
