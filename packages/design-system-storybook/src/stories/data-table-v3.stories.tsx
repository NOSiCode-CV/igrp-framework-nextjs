import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  IGRPDataTable,
  IGRPDataTableCellCheckbox,
  IGRPDataTableHeaderRowsSelect,
  IGRPFacetFilter,
  type ColumnDef,
} from '@igrp/igrp-framework-react-design-system';
import { useState } from 'react';

// Wave 3 of the canvas survey (docs/ds-v3/refactor/42-onda3-tabela.md): bulk actions, the
// mobile layouts, the scroll shadows and the faceted filter with a search.

type Client = {
  id: string;
  name: string;
  type: string;
  owner: string;
  secret: string;
  created: string;
  status: string;
};

const clients: Client[] = Array.from({ length: 24 }, (_, i) => ({
  id: `c${i}`,
  name: ['Portal do Cidadão', 'Balcão Único', 'Registo Predial', 'Finanças Online'][i % 4] + ` ${i + 1}`,
  type: i % 3 ? 'Confidencial' : 'Público',
  owner: ['Ana Lopes', 'Rui Tavares', 'Marta Silva'][i % 3]!,
  secret: `Expira em ${(i % 9) + 1} dias`,
  created: `2026-0${(i % 9) + 1}-1${i % 9}`,
  status: i % 5 ? 'Ativo' : 'Revogado',
}));

const columns: ColumnDef<Client>[] = [
  {
    id: 'select',
    header: ({ table }) => <IGRPDataTableHeaderRowsSelect table={table} />,
    cell: ({ row }) => <IGRPDataTableCellCheckbox row={row} />,
  },
  { accessorKey: 'name', header: 'Cliente', meta: { priority: 1 } },
  { accessorKey: 'type', header: 'Tipo', meta: { priority: 3 } },
  { accessorKey: 'owner', header: 'Responsável', meta: { priority: 2 } },
  { accessorKey: 'secret', header: 'Segredo', meta: { priority: 2, mobileLabel: 'Validade' } },
  { accessorKey: 'created', header: 'Criado em', meta: { priority: 3 } },
  { accessorKey: 'status', header: 'Estado', meta: { mobileStatus: true } },
];

const meta: Meta = {
  title: 'Horizon/DataTable v3',
  parameters: { layout: 'padded' },
};
export default meta;
type Story = StoryObj;

export const BulkActions: Story = {
  render: () => (
    <IGRPDataTable
      columns={columns}
      data={clients}
      getRowId={(row) => row.id}
      bulkActions={[
        { id: 'export', label: 'Exportar', iconName: 'Download', onAction: () => {} },
        {
          id: 'revoke',
          label: 'Revogar',
          tone: 'destructive',
          // The first selected row fails, so it stays selected.
          onAction: async (rows) => ({ failed: rows.slice(0, 1) }),
        },
      ]}
    />
  ),
};

export const MobileCards: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => (
    <IGRPDataTable columns={columns} data={clients} mobile="cards" rowTitle={(row) => row.name} />
  ),
};

export const MobileCardsVirtualized: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => (
    <IGRPDataTable
      columns={columns}
      data={Array.from({ length: 500 }, (_, i) => ({ ...clients[i % clients.length]!, id: `v${i}` }))}
      mobile="cards"
      virtualize={{ maxHeight: 480 }}
    />
  ),
};

export const MobilePriority: Story = {
  render: () => <IGRPDataTable columns={columns} data={clients} mobile="priority" />,
};

export const ScrollShadows: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <IGRPDataTable columns={columns} data={clients.slice(0, 6)} />
    </div>
  ),
};

const statusOptions = [
  { value: 'active', label: 'Ativo', count: 42 },
  { value: 'inactive', label: 'Inativo', count: 7 },
  { value: 'pending', label: 'Pendente', count: 3 },
  { value: 'revoked', label: 'Revogado', count: 0 },
  { value: 'expired', label: 'Expirado', count: 11 },
  { value: 'suspended', label: 'Suspenso', count: 2 },
];

export const FacetFilterSearch: Story = {
  render: function Render() {
    const [value, setValue] = useState<string[]>([]);
    return (
      <IGRPFacetFilter
        label="Estado"
        options={statusOptions}
        value={value}
        onValueChange={setValue}
        searchable
        resultCount={45}
      />
    );
  },
};
