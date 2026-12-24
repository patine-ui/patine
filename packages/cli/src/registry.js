// Reads the registry: shadcn registry items at <registry>/r/<name>.json and the index at <registry>/registry.json.
const { setTimeout: wait } = require('node:timers/promises');

const { name } = require('../package.json');
const { Failure, UsageError } = require('./errors');

/** What a person types: nothing is installed first, so every message can be pasted as it is. */
const BIN = `npx ${name}`;
const REGISTRY = 'https://registry.patine.dev';
const SCOPE = '@patine-pro';
const PRICING = 'https://patine.dev/pricing';
const FREE_LIST = 'https://patine.dev/signature';
const TIMEOUT_MS = 30_000;
const RETRY_MS = 500;

const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]']);

/** The registry's address without a trailing slash. The key travels to it, so it's https unless it's this machine. */
const parseRegistry = (address) => {
  const url = URL.canParse(address) ? new URL(address) : undefined;
  if (!url || !(url.protocol === 'https:' || (url.protocol === 'http:' && LOCAL.has(url.hostname))) || url.username || url.search)
    throw new UsageError(`"${address}" is not a registry address. It starts with https:// (http:// only for localhost).`);
  return (url.origin + url.pathname).replace(/\/+$/, '');
};

/** `receipt` or `@patine-pro/receipt` → `receipt`. */
const parseItemName = (text) => {
  const name = text.startsWith(`${SCOPE}/`) ? text.slice(SCOPE.length + 1) : text;
  if (!NAME.test(name)) throw new UsageError(`"${text}" is not an item name. Names look like "swipe-deck" or "${SCOPE}/swipe-deck".`);
  return name;
};

/** For a script or an agent, which can't be asked for the key and shouldn't be given it. */
const OWN_TERMINAL = `Run \`${BIN} login\` in your own terminal, or set PATINE_KEY there. Never paste the key into a chat.`;
const howToGetKey = ({ interactive }) =>
  `A key comes with Patine Pro: ${PRICING}\n${interactive ? `If you have one, run \`${BIN} login\`, or set PATINE_KEY.` : `If you have one, ${OWN_TERMINAL[0].toLowerCase()}${OWN_TERMINAL.slice(1)}`}`;

/** The registry asked for a key and there is none to send. */
class NoKey extends Failure {}

const distance = (a, b) => {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
};

/** Up to three names a mistyped one may stand for: a part of it, or a few letters away. */
const closest = (name, names) =>
  names
    .map((each) => ({
      each,
      score: each.includes(name) || name.includes(each) ? 1 : distance(name, each),
    }))
    .filter(({ score }) => score <= Math.max(2, Math.floor(name.length / 3)))
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map(({ each }) => each);

/** `key` is undefined before a login: the registry then gives the free items, and answers 401 to the rest. */
const createRegistry = ({ address, key, io }) => {
  const { host } = new URL(address);

  const request = async (path) => {
    try {
      const response = await io.fetch(`${address}${path}`, {
        headers: { ...(key && { Authorization: `Bearer ${key}` }), Accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      return {
        status: response.status,
        retryAfter: response.headers.get('retry-after'),
        text: await response.text(),
      };
    } catch (error) {
      if (error.name === 'TimeoutError') throw new Failure(`${host} didn't answer in ${TIMEOUT_MS / 1000} seconds. Try again.`);
      const proxy = io.env.HTTPS_PROXY || io.env.https_proxy;
      const hint =
        proxy && !io.env.NODE_USE_ENV_PROXY ? ' You have a proxy set: Node uses it from 22.21 and 24 on, with NODE_USE_ENV_PROXY=1.' : '';
      throw new Failure(`Couldn't reach ${host} (${error.cause?.code ?? error.message}). Check your connection.${hint}`);
    }
  };

  /** A path's JSON, or undefined when there's nothing there. */
  const read = async (path) => {
    let answer = await request(path);
    if (answer.status >= 500) {
      await wait(RETRY_MS);
      answer = await request(path);
    }
    const { status, text, retryAfter } = answer;
    let body;
    try {
      body = JSON.parse(text);
    } catch {}
    const said = typeof body?.message === 'string' ? body.message : '';
    if (status === 200 && body) return body;
    if (status === 404) return undefined;
    if (status === 401 && !key) throw new NoKey();
    if (status === 401) throw new Failure(`${host} got no license key it can read. Run \`${BIN} login\` to save it again.`);
    if (status === 403)
      throw new Failure(`${said || 'This license key is not active.'}\nTo use another key, run \`${BIN} login\` or set PATINE_KEY.`);
    if (status === 429) throw new Failure(said || `Too many requests. Try again in ${retryAfter ?? 60} seconds.`);
    if (status >= 500) throw new Failure(said || `${host} has a problem right now (${status}). Try again in a minute.`);
    throw new Failure(`${host} gave an answer that isn't the registry's (${status}). Is a proxy or a sign-in page in between?`);
  };

  /** Every item's name, and what the registry says of a license that ended: such a key reads the list and gets no items. */
  const index = async () => {
    const found = await read('/registry.json');
    if (!Array.isArray(found?.items)) throw new Failure(`${address} has no registry.json. Is it the right address?`);
    return {
      names: found.items.map((item) => item.name),
      ended: found.licence?.code === 'licence_expired' ? found.licence.message : undefined,
    };
  };
  const names = async () => (await index()).names;

  const item = async (name) => {
    const found = await read(`/r/${name}.json`).catch((error) => {
      if (!(error instanceof NoKey)) throw error;
      throw new Failure(`"${name}" isn't one of the free pieces (${FREE_LIST} marks them), so it needs a license key. ${howToGetKey(io)}`);
    });
    if (found && Array.isArray(found.files))
      return {
        dependencies: [],
        registryDependencies: [],
        ...found,
        name,
      };
    if (found) throw new Failure(`The registry's "${name}" has no files. Write to support@patine.dev.`);
    const near = closest(name, await names().catch(() => []));
    throw new Failure(
      `There is no item named "${name}".${near.length ? ` Did you mean ${near.join(', ')}?` : ''} \`${BIN} list\` shows them all.`
    );
  };

  /** The items and everything they need, each once, the ones asked for first. */
  const itemsWithNeeds = async (wanted) => {
    const seen = new Set(wanted);
    const items = [];
    for (let level = [...seen]; level.length; ) {
      const found = await Promise.all(level.map(item));
      items.push(...found);
      level = [...new Set(found.flatMap((each) => each.registryDependencies.map(parseItemName)))].filter((name) => !seen.has(name));
      for (const name of level) seen.add(name);
    }
    return items;
  };

  return {
    index,
    names,
    itemsWithNeeds,
  };
};

module.exports = { BIN, OWN_TERMINAL, REGISTRY, SCOPE, closest, createRegistry, howToGetKey, parseItemName, parseRegistry };
