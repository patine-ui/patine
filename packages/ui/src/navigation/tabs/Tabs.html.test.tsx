import { renderToString } from 'react-dom/server';

import { Text } from '@/core/primitives/Text';
import { Tabs } from './Tabs';

const ITEMS = [
  { value: 'a', label: 'Account', content: <Text>Your name</Text> },
  { value: 'b', label: 'Password', content: <Text>Change it</Text> },
];

const controls = (html: string) => [...html.matchAll(/aria-controls="([^"]+)"/g)].map((match) => match[1]);

describe("Tabs in a server's HTML", () => {
  it('has the active panel alone, and points at nothing else', () => {
    const html = renderToString(<Tabs items={ITEMS} />);
    expect(html).toContain('Your name');
    expect(html).not.toContain('Change it');
    expect(controls(html)).toHaveLength(1);
    expect(html).toContain(`id="${controls(html)[0]}"`);
  });

  it('has every panel with forceMount, the others hidden', () => {
    const html = renderToString(<Tabs items={ITEMS} forceMount />);
    expect(html).toContain('Change it');
    expect(controls(html)).toHaveLength(2);
    for (const id of controls(html)) expect(html).toContain(`id="${id}"`);
    expect(html.match(/<div[^>]*aria-hidden="true"[^>]*role="tabpanel"[^>]*>/g)).toHaveLength(1);
  });
});
