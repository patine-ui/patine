const { closest, createRegistry, parseItemName, parseRegistry } = require('./registry');

const answer = (status, body, headers) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers });

/** A registry that gives these answers in turn, by path or to anything. */
const open = (answers, env = {}) => {
  const fetch = jest.fn(async (url) => {
    const { pathname } = new URL(url);
    const next = Array.isArray(answers) ? answers.shift() : answers[pathname];
    if (next instanceof Error) throw next;
    return next?.clone() ?? answer(404, { message: 'none' });
  });
  return {
    fetch,
    registry: createRegistry({ address: 'https://registry.test', key: 'SECRET-KEY', io: { fetch, env } }),
  };
};

const item = (name, needs = []) => answer(200, { name, files: [], registryDependencies: needs.map((each) => `@patine-pro/${each}`) });

it.each([
  ['receipt', 'receipt'],
  ['@patine-pro/swipe-deck', 'swipe-deck'],
])('takes %s', (text, name) => expect(parseItemName(text)).toBe(name));

it.each(['../x', 'a/b', 'A', '', '-a', 'a--b', 'a?b', 'a%2fb', '@other/a', '@patine-pro/', 'a & calc', 'https://x.test/a.json'])(
  'refuses %p as a name',
  (text) => expect(() => parseItemName(text)).toThrow('not an item name')
);

it.each([
  ['https://registry.test/', 'https://registry.test'],
  ['http://localhost:8787', 'http://localhost:8787'],
  ['https://x.test/patine/', 'https://x.test/patine'],
])('takes the address %s', (address, clean) => expect(parseRegistry(address)).toBe(clean));

it.each(['http://registry.test', 'registry.test', 'file:///a', `https://me:${'pass'}@x.test`, 'https://x.test/?key=1'])(
  'refuses the address %s',
  (address) => expect(() => parseRegistry(address)).toThrow('not a registry address')
);

it.each([
  ['reciept', ['receipt']],
  ['swipe', ['swipe-deck']],
  ['zzzzzz', []],
])('suggests for %s', (name, near) => expect(closest(name, ['receipt', 'swipe-deck', 'rings', 'globe'])).toEqual(near));

it('gets each item once, through what they need, circles too', async () => {
  const { registry, fetch } = open({
    '/r/bank.json': item('bank', ['kit', 'receipt']),
    '/r/receipt.json': item('receipt', ['kit', 'bank']),
    '/r/kit.json': item('kit'),
  });
  const items = await registry.itemsWithNeeds(['bank', 'receipt']);
  expect(items.map(({ name }) => name)).toEqual(['bank', 'receipt', 'kit']);
  expect(fetch).toHaveBeenCalledTimes(3);
});

it('sends the key in a header and never in the address', async () => {
  const { registry, fetch } = open({ '/r/kit.json': item('kit') });
  await registry.itemsWithNeeds(['kit']);
  const [url, { headers }] = fetch.mock.calls[0];
  expect(url).toBe('https://registry.test/r/kit.json');
  expect(headers.Authorization).toBe('Bearer SECRET-KEY');
});

it('suggests names for an unknown item', async () => {
  const { registry } = open({ '/registry.json': answer(200, { items: [{ name: 'receipt' }] }) });
  await expect(registry.itemsWithNeeds(['reciept'])).rejects.toThrow('Did you mean receipt?');
});

const offline = Object.assign(new TypeError('fetch failed'), { cause: { code: 'ENOTFOUND' } });
const slow = Object.assign(new Error('aborted'), { name: 'TimeoutError' });

it.each([
  ['401', [answer(401, { message: 'x' })], 'got no license key it can read'],
  ['403, in its words', [answer(403, { message: 'It ended.' })], /It ended\.\nTo use another key, run `npx @patine-ui\/cli login`/],
  ['429, with the wait', [answer(429, '', { 'Retry-After': '60' })], 'Try again in 60 seconds'],
  ['two 5xx', [answer(502, ''), answer(502, { message: "Couldn't check the key." })], "Couldn't check the key."],
  ['a sign-in page', [answer(200, '<html>')], 'sign-in page'],
  ['no network', [offline], "Couldn't reach registry.test (ENOTFOUND)"],
  ['a timeout', [slow], "didn't answer in 30 seconds"],
])('explains %s', async (_, answers, message) => {
  await expect(open(answers).registry.names()).rejects.toThrow(message);
});

it('says how to use a proxy when one is set and Node ignores it', async () => {
  await expect(open([offline], { HTTPS_PROXY: 'http://p' }).registry.names()).rejects.toThrow('NODE_USE_ENV_PROXY=1');
});

it('tries a 5xx once more', async () => {
  const { registry, fetch } = open([answer(503, ''), answer(200, { items: [{ name: 'kit' }] })]);
  await expect(registry.names()).resolves.toEqual(['kit']);
  expect(fetch).toHaveBeenCalledTimes(2);
});
