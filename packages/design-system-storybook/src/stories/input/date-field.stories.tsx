import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { IGRPDateField } from '@igrp/igrp-framework-react-design-system';

// DS v3, ticket 12: a date typed as dd/mm/aaaa, with the calendar as a help.
export default {
  title: 'Components/Input/DateField',
  parameters: { layout: 'padded' },
} as Meta;

type Story = StoryObj;

export const Estados: Story = {
  render: () => (
    <div className='grid max-w-3xl grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2'>
      <IGRPDateField
        name='vazio'
        label='Data do pedido'
        helperText='dd/mm/aaaa'
      />
      <IGRPDateField
        name='preenchido'
        label='Data de nascimento'
        defaultValue='2026-11-10'
      />
      <IGRPDateField
        name='erro'
        label='Data de emissão'
        error='Indique uma data até 31/12/2026.'
      />
      <IGRPDateField
        name='bloqueado'
        label='Data de registo'
        defaultValue='2026-03-02'
        disabled
        disabledReason='Atribuída pelo sistema ao registar o pedido'
      />
      <IGRPDateField
        name='leitura'
        label='Data do registo'
        defaultValue='2026-11-10'
        helperText='Data do registo; não se altera.'
        readOnly
      />
    </div>
  ),
};

export const DataImpossivel: Story = {
  render: () => (
    <div className='max-w-sm'>
      <IGRPDateField
        name='validade'
        label='Data de validade'
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Data de validade' });
    await userEvent.type(field, '31112026');
    await userEvent.tab();
    await expect(field).toHaveAccessibleDescription('Novembro tem 30 dias.');
  },
};

export const Intervalo: Story = {
  render: () => (
    <div className='max-w-sm'>
      <IGRPDateField
        name='inicio'
        label='Início da licença'
        min='2026-01-01'
        max='2026-12-31'
        defaultValue='2026-11-10'
      />
    </div>
  ),
};
