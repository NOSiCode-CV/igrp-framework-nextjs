import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  IGRPDataTable,
  IGRPDataTableCellAmount,
  IGRPDataTableCellBadge,
  IGRPDataTableCellCheckbox,
  IGRPDataTableCellDate,
  IGRPDataTableCellExpander,
  IGRPDataTableCellLink,
  IGRPDataTableFacetedFilterFn,
  IGRPDataTableFilterFaceted,
  IGRPDataTableFilterInput,
  IGRPDataTableFilterSelect,
  IGRPDataTableHeaderRowsSelect,
  IGRPDataTableHeaderSortToggle,
  type ColumnDef,
  type IGRPDataTableAction,
  type IGRPDataTableProps,
  type RowSelectionState,
} from '@igrp/igrp-framework-react-design-system';
import { useReducer, useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

type UserRow = {
  id: number;
  name: string;
  role: 'Admin' | 'Manager' | 'Analyst' | 'Viewer';
  status: 'Active' | 'Pending' | 'Inactive';
  amount: number;
  completed: number;
  total: number;
  createdAt: string;
  website: string;
};

const rows: UserRow[] = Array.from({ length: 16 }).map((_, index) => {
  const roles: UserRow['role'][] = ['Admin', 'Manager', 'Analyst', 'Viewer'];
  const statuses: UserRow['status'][] = ['Active', 'Pending', 'Inactive'];

  const total = 10;
  const completed = index % (total + 1);
  return {
    id: index + 1,
    name: `User ${index + 1}`,
    role: roles[index % roles.length] as UserRow['role'],
    status: statuses[index % statuses.length] as UserRow['status'],
    amount: 1200 + index * 95,
    completed,
    total,
    createdAt: new Date(2025, (index % 12) + 1, (index % 28) + 1).toISOString(),
    website: `https://example.com/users/${index + 1}`,
  };
});

const roleOptions = [
  { value: 'Admin', label: 'Admin' },
  { value: 'Manager', label: 'Manager' },
  { value: 'Analyst', label: 'Analyst' },
  { value: 'Viewer', label: 'Viewer' },
];

const statusOptions = [
  { value: 'Active', label: 'Active' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Inactive', label: 'Inactive' },
];

const getStatusBadgeColor = (status: UserRow['status']) => {
  if (status === 'Active') return 'success';
  if (status === 'Pending') return 'warning';
  return 'destructive';
};

const columns: ColumnDef<UserRow>[] = [
  {
    id: 'select',
    header: ({ table }) => <IGRPDataTableHeaderRowsSelect table={table} />,
    cell: ({ row }) => <IGRPDataTableCellCheckbox row={row} />,
    enableSorting: false,
    enableHiding: false,
    size: 46,
  },
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <IGRPDataTableHeaderSortToggle
        column={column}
        title='Name'
      />
    ),
    cell: ({ row }) => row.original.name,
  },
  {
    accessorKey: 'role',
    header: ({ column }) => (
      <IGRPDataTableHeaderSortToggle
        column={column}
        title='Role'
      />
    ),
    cell: ({ row }) => row.original.role,
  },
  {
    accessorKey: 'status',
    // Without it the auto filter matches by substring, so «Active» also kept «Inactive».
    filterFn: IGRPDataTableFacetedFilterFn,
    header: ({ column }) => (
      <IGRPDataTableHeaderSortToggle
        column={column}
        title='Status'
      />
    ),
    cell: ({ row }) => (
      <IGRPDataTableCellBadge
        label={row.original.status}
        color={getStatusBadgeColor(row.original.status)}
        variant='soft'
      />
    ),
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => (
      <IGRPDataTableHeaderSortToggle
        column={column}
        title='Amount'
      />
    ),
    cell: ({ row }) => (
      <IGRPDataTableCellAmount
        field={String(row.original.amount)}
        currency='USD'
        language='en-US'
      />
    ),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <IGRPDataTableHeaderSortToggle
        column={column}
        title='Created At'
      />
    ),
    cell: ({ row }) => <IGRPDataTableCellDate date={row.original.createdAt} />,
  },
  {
    accessorKey: 'website',
    header: 'Website',
    cell: ({ row }) => (
      <IGRPDataTableCellLink
        href={row.original.website}
        target='_blank'
        showIcon
        iconName='ExternalLink'
      >
        Profile
      </IGRPDataTableCellLink>
    ),
    enableSorting: false,
  },
];

const meta: Meta<typeof IGRPDataTable> = {
  title: 'Components/DataTable',
  component: IGRPDataTable,
  parameters: {
    a11y: { test: 'error' },
    layout: 'padded',
  },
};

export default meta;

type Story = StoryObj<IGRPDataTableProps<UserRow, unknown>>;

export const Default: Story = {
  args: {
    data: rows,
    columns,
  },
  render: (args) => (
    <div className='mx-auto w-full max-w-7xl p-4'>
      <IGRPDataTable {...args} />
    </div>
  ),
};

export const WithClientFilters: Story = {
  args: {
    data: rows,
    columns,
    showFilter: true,
    clientFilters: [
      {
        columnId: 'name',
        component: ({ column }) => (
          <IGRPDataTableFilterInput
            column={column}
            placeholder='Search by name'
          />
        ),
      },
      {
        columnId: 'role',
        component: ({ column }) => (
          <IGRPDataTableFilterSelect
            column={column}
            options={roleOptions}
            placeholder='Select role'
            className='min-w-44'
          />
        ),
      },
      {
        columnId: 'status',
        component: ({ column }) => (
          <IGRPDataTableFilterFaceted
            column={column}
            options={statusOptions}
            placeholder='Status'
            iconName='BadgeCheck'
          />
        ),
      },
    ],
  },
  render: (args) => (
    <div className='mx-auto w-full max-w-7xl p-4'>
      <IGRPDataTable {...args} />
    </div>
  ),
};

export const WithPagination: Story = {
  args: {
    data: rows,
    columns,
    showPagination: true,
    pageSizePagination: [5, 10, 20],
  },
  render: (args) => (
    <div className='mx-auto w-full max-w-7xl p-4'>
      <IGRPDataTable {...args} />
    </div>
  ),
};

export const WithNumericPagination: Story = {
  args: {
    data: rows,
    columns,
    showPagination: true,
    isNumericPagination: true,
    pageSizePagination: [5, 10, 20],
  },
  render: (args) => (
    <div className='mx-auto w-full max-w-7xl p-4'>
      <IGRPDataTable {...args} />
    </div>
  ),
};

export const WithSwitchSelection: Story = {
  args: {
    data: rows,
    // `selection` adds its own column, so drop the hand-built checkbox one.
    columns: columns.filter((column) => column.id !== 'select'),
    selection: 'switch',
  },
  render: (args) => (
    <div className='mx-auto w-full max-w-7xl p-4'>
      <IGRPDataTable {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [first] = within(canvasElement).getAllByRole('switch');
    await userEvent.click(first!);
    await expect(first).toHaveAttribute('aria-checked', 'true');
  },
};

export const WithToggleColumns: Story = {
  args: {
    data: rows,
    columns,
    showToggleColumn: true,
    toggleLabel: 'Columns',
    toggleOptionsLabel: 'Show/Hide columns',
  },
  render: (args) => (
    <div className='mx-auto w-full max-w-7xl p-4'>
      <IGRPDataTable {...args} />
    </div>
  ),
};

export const ServerSideFilterMode: Story = {
  args: {
    data: rows,
    columns,
    isServerSide: true,
    showFilter: true,
    serverFilterComponent: (
      <div className='rounded-md border px-3 py-2 text-sm text-muted-foreground'>
        Custom server-side filter UI area
      </div>
    ),
  },
  render: (args) => (
    <div className='mx-auto w-full max-w-7xl p-4'>
      <IGRPDataTable {...args} />
    </div>
  ),
};

const columnsWithExpand: ColumnDef<UserRow>[] = [
  {
    id: 'expand',
    // A header cell needs a name even when it shows nothing.
    header: () => <span className='sr-only'>Expand</span>,
    cell: ({ row }) => (
      <IGRPDataTableCellExpander
        row={row}
        field='user'
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 46,
  },
  ...columns,
];

export const WithExpandableRows: Story = {
  args: {
    data: rows,
    columns: columnsWithExpand,
    getRowCanExpand: () => true,
    renderSubComponent: (row) => (
      <div className='grid gap-2 rounded-md bg-muted/40 p-3 text-sm'>
        <p>
          <strong>User:</strong> {row.original.name}
        </p>
        <p>
          <strong>Role:</strong> {row.original.role}
        </p>
        <p>
          <strong>Status:</strong> {row.original.status}
        </p>
        <p>
          <strong>Progress:</strong> {row.original.completed}/{row.original.total}
        </p>
      </div>
    ),
  },
  render: (args) => (
    <div className='mx-auto w-full max-w-7xl p-4'>
      <IGRPDataTable {...args} />
    </div>
  ),
};

/**
 * Regression guard for R2 P0 #1: an unrelated parent re-render must not rebuild
 * the table's column model. We snapshot the rendered <th> cells, bump an
 * unrelated counter in the parent (forcing IGRPDataTable to re-render with the
 * SAME `columns`/`data` references), and assert the header markup is unchanged.
 * Before the useMemo fix, allColumns/filterDescriptors/the column helper were
 * rebuilt every render and TanStack reset its column model.
 */
export const ColumnModelStable: Story = {
  args: { data: rows, columns },
  render: (args) => {
    const [count, bump] = useReducer((n: number) => n + 1, 0);
    return (
      <div className='mx-auto w-full max-w-7xl p-4'>
        <button
          type='button'
          data-testid='bump'
          onClick={bump}
        >
          unrelated re-render: {count}
        </button>
        <IGRPDataTable {...args} />
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    const headerText = async () => {
      const cells = await canvas.findAllByRole('columnheader');
      return cells.map((c) => c.textContent).join('|');
    };

    const before = await headerText();
    expect(before).toContain('Name');

    await step('force an unrelated parent re-render', async () => {
      await userEvent.click(canvas.getByTestId('bump'));
      await waitFor(() => expect(canvas.getByTestId('bump')).toHaveTextContent('1'));
    });

    const after = await headerText();
    // Identical header markup ⇒ the column model was not rebuilt on the parent re-render.
    expect(after).toBe(before);
  },
};

/** DS v4: a selected row carries the selection tint and the 2px active bar, besides the checked box. */
export const WithSelectedRows: Story = {
  args: {
    data: rows,
    columns,
  },
  render: function Render(args) {
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({ '0': true, '2': true });
    return (
      <div className='mx-auto w-full max-w-7xl p-4'>
        <IGRPDataTable
          {...args}
          rowSelection={rowSelection}
          onRowSelectionChange={setRowSelection}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const boxes = await canvas.findAllByRole('checkbox', {
      name: /^(Selecionar linha|Select row)$/,
    });
    expect(boxes[0]).toBeChecked();
    expect(boxes[1]).not.toBeChecked();
    expect(boxes[2]).toBeChecked();
  },
};

const manyRows: UserRow[] = Array.from({ length: 2000 }, (_, index) => ({
  ...rows[index % rows.length]!,
  id: index + 1,
  name: `User ${index + 1}`,
}));

/** DS v3: 2000 rows, only the ones in view rendered; the header stays fixed and the table announces the total. */
export const Virtualized: Story = {
  args: {
    data: manyRows,
    columns,
    virtualize: { maxHeight: 480 },
  },
  render: function Render(args) {
    const [selected, setSelected] = useState(0);
    return (
      <div className='mx-auto w-full max-w-7xl p-4'>
        <p
          className='mb-2 text-sm text-muted-foreground'
          aria-live='polite'
        >
          {selected} / {manyRows.length}
        </p>
        <IGRPDataTable
          {...args}
          onSelectionChange={(picked) => setSelected(picked.length)}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = await canvas.findByRole('table');
    expect(table).toHaveAttribute('aria-rowcount', '2001');
    expect(canvas.getAllByRole('row').length).toBeLessThan(100);
    await userEvent.click(canvas.getByRole('checkbox', { name: /^(Selecionar tudo|Select all)$/ }));
    await waitFor(() => expect(canvas.getByText('2000 / 2000')).toBeInTheDocument());
  },
};

const rowActions: IGRPDataTableAction<UserRow>[] = [
  { type: 'link', label: 'Ver', href: (row) => `/users/${row.original.id}`, icon: 'Eye' },
  {
    type: 'modal',
    label: 'Editar',
    icon: 'Pencil',
    render: (row, close) => (
      <div className='flex flex-col gap-3 p-6'>
        <p>{row.original.name}</p>
        <button
          type='button'
          className='self-start underline'
          onClick={close}
        >
          Fechar
        </button>
      </div>
    ),
  },
  {
    type: 'alert',
    label: 'Eliminar',
    icon: 'Trash',
    title: 'Eliminar utilizador?',
    description: 'O utilizador perde o acesso.',
    onConfirm: () => {},
  },
];

const rowActionsArgs = {
  data: rows.slice(0, 4),
  columns: columns.slice(1, 4),
  actions: rowActions,
  getRowLabel: (row: UserRow) => row.name,
};

/** DS v3: with a mouse, the ⋯ menu is a dropdown named «Ações para {nome}». */
export const RowActionsWithMouse: Story = {
  args: rowActionsArgs,
  // These two stories gate on axe, unlike the rest of the file.
  parameters: { a11y: { test: 'error' } },
  render: (args) => (
    <div className='mx-auto w-full max-w-7xl p-4'>
      <IGRPDataTable {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(document.body);
    await userEvent.click(
      await canvas.findByRole('button', { name: /^(Ações para|Actions for) User 1$/ }),
    );
    const menu = await page.findByRole('menu');
    const items = within(menu)
      .getAllByRole('menuitem')
      .map((item) => item.textContent);
    expect(items).toEqual(['Ver', 'Editar', 'Eliminar']);
    // Close it: an open Radix menu aria-hides the rest of the page, which axe flags on the root.
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(
        canvas.getByRole('button', { name: /^(Ações para|Actions for) User 1$/ }),
      ).toHaveFocus(),
    );
  },
};

/** DS v3: on a touch screen (`pointer: coarse`), the same menu opens as a bottom sheet. */
export const RowActionsOnTouch: Story = {
  args: rowActionsArgs,
  parameters: { a11y: { test: 'error' } },
  // Storybook runs on a mouse: answer `(pointer: coarse)` as a touch screen would.
  beforeEach: () => {
    const original = window.matchMedia;
    window.matchMedia = (query: string) => {
      const real = original.call(window, query);
      if (!query.includes('pointer: coarse')) return real;
      // MediaQueryList keeps its methods on the prototype: delegate them, override only `matches`.
      return {
        matches: true,
        media: query,
        onchange: null,
        addEventListener: real.addEventListener.bind(real),
        removeEventListener: real.removeEventListener.bind(real),
        addListener: real.addListener.bind(real),
        removeListener: real.removeListener.bind(real),
        dispatchEvent: real.dispatchEvent.bind(real),
      } as MediaQueryList;
    };
    return () => {
      window.matchMedia = original;
    };
  },
  render: (args) => (
    <div className='mx-auto w-full max-w-7xl p-4'>
      <IGRPDataTable {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(document.body);
    await userEvent.click(
      await canvas.findByRole('button', { name: /^(Ações para|Actions for) User 1$/ }),
    );
    const sheet = await page.findByRole('dialog', { name: /^(Ações para|Actions for) User 1$/ });
    expect(page.queryByRole('menu')).toBeNull();
    const items = [...sheet.querySelectorAll('a, button')].map((item) => item.textContent);
    expect(items).toEqual(['Ver', 'Editar', 'Eliminar']);
  },
};
