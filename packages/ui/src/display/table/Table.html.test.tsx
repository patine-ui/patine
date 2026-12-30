import { renderToString } from 'react-dom/server';

import { Text } from '@/core/primitives/Text';
import { Table } from './Table';

const COLUMNS = [{ key: 'id', title: 'Invoice' }];
const DATA = [{ id: 'INV-1' }];

const namedBy = (html: string) => html.match(/<div[^>]*aria-labelledby="([^"]+)"[^>]*role="table"/)?.[1];

describe("Table in a server's HTML", () => {
  it('is named by its caption', () => {
    const html = renderToString(<Table columns={COLUMNS} data={DATA} caption="Invoices" />);
    const id = namedBy(html);
    expect(id).toBeTruthy();
    expect(html).toMatch(new RegExp(`<h3[^>]*id="${id}"[^>]*>Invoices</h3>`));
  });

  it("is named by a caption of the app's own", () => {
    const html = renderToString(<Table columns={COLUMNS} data={DATA} caption={<Text>Invoices</Text>} />);
    expect(html).toContain(`id="${namedBy(html)}"`);
  });

  it('points at nothing without a caption', () => {
    expect(renderToString(<Table columns={COLUMNS} data={DATA} />)).not.toContain('aria-labelledby');
  });
});
