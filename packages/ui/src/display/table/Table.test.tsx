import { fireEvent, render, screen } from '@testing-library/react-native';

import { Table } from './Table';

type Invoice = { id: string; customer: string; amount: number };
const DATA: Invoice[] = [
  { id: 'INV-2', customer: 'Bea', amount: 250 },
  { id: 'INV-1', customer: 'Ana', amount: 90 },
];
const COLUMNS = [
  { key: 'id', title: 'Invoice' },
  { key: 'customer', title: 'Customer', sortable: true },
  { key: 'amount', title: 'Amount', align: 'end' as const, sortable: true, accessor: (r: Invoice) => r.amount * 100 },
];

describe('Table', () => {
  it('draws a header and a row per item', async () => {
    await render(<Table columns={COLUMNS} data={DATA} caption="Invoices" />);
    expect(screen.getAllByRole('columnheader')).toHaveLength(3);
    expect(screen.getAllByRole('cell')).toHaveLength(6);
    expect(screen.getByText('25000')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Invoices' })).toBeTruthy();
  });

  it('sorts when a sortable header is pressed, and reports it', async () => {
    const onSortChange = jest.fn();
    await render(<Table columns={COLUMNS} data={DATA} onSortChange={onSortChange} />);
    await fireEvent.press(screen.getByText('Customer'));
    expect(onSortChange).toHaveBeenLastCalledWith({ key: 'customer', direction: 'asc' });
    expect(screen.getAllByText(/INV-/).map((t) => t.props.children)).toEqual(['INV-1', 'INV-2']);
    expect(screen.getByRole('columnheader', { name: 'Customer ↑' })).toBeTruthy();
    await fireEvent.press(screen.getByText('Customer'));
    expect(screen.getByRole('columnheader', { name: 'Customer ↓' })).toBeTruthy();
  });

  it('keeps the given order with manualSort', async () => {
    await render(<Table columns={COLUMNS} data={DATA} sort={{ key: 'customer', direction: 'asc' }} manualSort />);
    expect(screen.getAllByText(/INV-/).map((t) => t.props.children)).toEqual(['INV-2', 'INV-1']);
  });

  it('presses rows and shows the empty text', async () => {
    const onRowPress = jest.fn();
    await render(<Table columns={COLUMNS} data={DATA} onRowPress={onRowPress} />);
    await fireEvent.press(screen.getByText('Bea'));
    expect(onRowPress).toHaveBeenCalledWith(DATA[0], 0);
    await screen.rerender(<Table columns={COLUMNS} data={[]} />);
    expect(screen.getByText('No results.')).toBeTruthy();
  });

  it('selects rows beside their press, and all of them from the header', async () => {
    const onRowPress = jest.fn();
    const onSelectedKeysChange = jest.fn();
    await render(
      <Table
        columns={COLUMNS}
        data={DATA}
        onRowPress={onRowPress}
        selectable
        defaultSelectedKeys={['OTHER-PAGE']}
        onSelectedKeysChange={onSelectedKeysChange}
      />
    );
    const all = () => screen.getByRole('checkbox', { name: 'Select all rows' });
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Select INV-1' }));
    expect(onSelectedKeysChange).toHaveBeenLastCalledWith(['OTHER-PAGE', 'INV-1']);
    expect(onRowPress).not.toHaveBeenCalled();
    expect(all().props['aria-checked'] ?? all().props.accessibilityState?.checked).toBe('mixed');
    await fireEvent.press(all());
    expect(onSelectedKeysChange).toHaveBeenLastCalledWith(['OTHER-PAGE', 'INV-2', 'INV-1']);
    await fireEvent.press(all());
    expect(onSelectedKeysChange).toHaveBeenLastCalledWith(['OTHER-PAGE']);
    await fireEvent.press(screen.getByText('Bea'));
    expect(onRowPress).toHaveBeenCalledWith(DATA[0], 0);
  });

  it('draws placeholders for a first load, and keeps the rows for the next ones', async () => {
    await render(<Table columns={COLUMNS} data={[]} loading />);
    expect(screen.queryByText('No results.')).toBeNull();
    await screen.rerender(<Table columns={COLUMNS} data={DATA} loading />);
    expect(screen.getByText('Bea')).toBeTruthy();
  });

  it('totals the rows in a footer, and keeps the header past maxHeight', async () => {
    const columns = [
      { key: 'customer', title: 'Customer', footer: 'Total' },
      { key: 'amount', title: 'Amount', footer: (rows: readonly Invoice[]) => rows.reduce((sum, r) => sum + r.amount, 0) },
    ];
    await render(<Table columns={columns} data={DATA} maxHeight={120} />);
    expect(screen.getByText('Total')).toBeTruthy();
    expect(screen.getByText('340')).toBeTruthy();
    await screen.rerender(<Table columns={columns} data={[]} maxHeight={120} />);
    expect(screen.queryByText('Total')).toBeNull();
  });

  it('groups rows under headings, in their first order, and sorts inside them', async () => {
    const onRowPress = jest.fn();
    const orders = [
      { id: '1', customer: 'Dana', status: 'Paid' },
      { id: '2', customer: 'Bea', status: 'Late' },
      { id: '3', customer: 'Ana', status: 'Paid' },
    ];
    await render(
      <Table
        columns={[
          { key: 'id', title: 'Order' },
          { key: 'customer', title: 'Customer', rowHeader: true },
        ]}
        data={orders}
        groupBy={(row) => row.status}
        sort={{ key: 'customer', direction: 'asc' }}
        selectable
        onRowPress={onRowPress}
      />
    );
    expect(screen.getAllByText(/^(Paid|Late|Ana|Bea|Dana)$/).map((t) => t.props.children)).toEqual(['Paid', 'Ana', 'Dana', 'Late', 'Bea']);
    expect(screen.getByRole('checkbox', { name: 'Select Bea' })).toBeTruthy();
    await fireEvent.press(screen.getByText('Bea'));
    expect(onRowPress).toHaveBeenCalledWith(orders[1], 2);
  });

  it('names each row by its rowHeader column', async () => {
    const [id, ...others] = COLUMNS;
    if (!id) throw new Error('no columns');
    await render(<Table columns={[{ ...id, rowHeader: true }, ...others]} data={DATA} />);
    expect(screen.getAllByRole('rowheader')).toHaveLength(DATA.length);
  });
});
