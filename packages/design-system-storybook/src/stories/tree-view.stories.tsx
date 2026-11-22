import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { IGRPBadge, IGRPTreeView, type IGRPTreeViewItem } from '@igrp/igrp-framework-react-design-system';

// DS v3, ticket 17: a tree with one Tab stop and the arrows, ported from Astryx's TreeList.
export default {
  title: 'Components/TreeView',
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div className='max-w-sm'>
        <Story />
      </div>
    ),
  ],
} as Meta;

type Story = StoryObj;

const departamentos: IGRPTreeViewItem[] = [
  {
    id: 'dg',
    label: 'Direção-Geral',
    icon: 'Building2',
    children: [
      { id: 'rh', label: 'Recursos Humanos', icon: 'Users', endContent: <IGRPBadge color='secondary' variant='soft'>12</IGRPBadge> },
      {
        id: 'ti',
        label: 'Tecnologias de Informação',
        icon: 'Cpu',
        children: [
          { id: 'infra', label: 'Infraestrutura' },
          { id: 'dev', label: 'Desenvolvimento de aplicações para os serviços desconcentrados' },
        ],
      },
    ],
  },
  { id: 'fin', label: 'Finanças', icon: 'Landmark' },
  { id: 'arq', label: 'Arquivo histórico', icon: 'Archive', disabled: true },
];

/** Open and closed branches, a selected item, a disabled one and a long name. */
export const Departamentos: Story = {
  render: function Render() {
    const [selected, setSelected] = useState<string | null>('rh');
    return (
      <IGRPTreeView
        aria-label='Departamentos'
        items={departamentos}
        defaultExpandedIds={['dg']}
        selectedId={selected}
        onSelect={(item) => setSelected(item.id)}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tree = canvas.getByRole('tree', { name: 'Departamentos' });
    // The Tab stop is the selected item.
    await userEvent.tab();
    // The badge's count is part of the item's name.
    expect(canvas.getByRole('treeitem', { name: 'Recursos Humanos 12' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    const ti = canvas.getByRole('treeitem', { name: 'Tecnologias de Informação' });
    expect(ti).toHaveAttribute('aria-expanded', 'true');
    expect(within(tree).getByRole('treeitem', { name: 'Infraestrutura' })).toHaveAttribute('aria-level', '3');
  },
};

/** Everything closed: only the first level shows. */
export const Fechada: Story = {
  render: () => <IGRPTreeView aria-label='Departamentos' items={departamentos} />,
};
