import { renderToString } from 'react-dom/server';

import { Text } from '@/core/primitives/Text';
import { Accordion } from './Accordion';

const ITEMS = [
  { value: 'a', title: 'Shipping', content: <Text>Two days.</Text> },
  { value: 'b', title: 'Returns', content: <Text>Thirty days.</Text> },
];

const controls = (html: string) => [...html.matchAll(/aria-controls="([^"]+)"/g)].map((match) => match[1]);

describe("Accordion in a server's HTML", () => {
  it('has the open section alone, and points at nothing else', () => {
    const html = renderToString(<Accordion items={ITEMS} defaultValue="a" />);
    expect(html).toContain('Two days.');
    expect(html).not.toContain('Thirty days.');
    expect(controls(html)).toHaveLength(1);
    expect(html).toContain(`id="${controls(html)[0]}"`);
  });

  it('has every section with forceMount, the closed one hidden', () => {
    const html = renderToString(<Accordion items={ITEMS} defaultValue="a" forceMount />);
    expect(html).toContain('Thirty days.');
    expect(controls(html)).toHaveLength(2);
    for (const id of controls(html)) expect(html).toContain(`id="${id}"`);
    expect(html.match(/<section[^>]*aria-hidden="true"[^>]*>/g)).toEqual([expect.stringContaining('display:none')]);
  });
});
