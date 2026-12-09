import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { IGRPButton, IGRPEmptyState } from '@igrp/igrp-framework-react-design-system';

// Canvas «Marca e lockup»: «first-time» and «no-data» draw the horizon motif (sun on a thin line);
// «no-results» and «done» keep the icon of the situation.
const meta: Meta<typeof IGRPEmptyState> = {
  title: 'Components/EmptyState',
  component: IGRPEmptyState,
  parameters: { layout: 'padded', a11y: { test: 'error' } },
};

export default meta;
type Story = StoryObj<typeof IGRPEmptyState>;

export const WithHorizon: Story = {
  render: () => (
    <div className='grid max-w-3xl gap-4 sm:grid-cols-2'>
      <IGRPEmptyState
        kind='first-time'
        title='Ainda não há pedidos'
        description='Crie o primeiro pedido para começar.'
        action={<IGRPButton>Novo pedido</IGRPButton>}
      />
      <IGRPEmptyState
        kind='no-data'
        title='Sem registos neste período'
        description='Escolha outro intervalo de datas.'
      />
      <IGRPEmptyState
        kind='no-results'
        title='Nenhum resultado'
        description='Limpe os filtros ou mude a pesquisa.'
      />
      <IGRPEmptyState
        kind='done'
        title='Tudo tratado'
        description='Não há tarefas por fazer.'
      />
    </div>
  ),
};
