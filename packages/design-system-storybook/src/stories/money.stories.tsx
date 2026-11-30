import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { IGRPCurrencyField, IGRPMoney } from '@igrp/igrp-framework-react-design-system';

// DS v3, ticket 09: escudos as they are written in Cabo Verde.
export default {
  title: 'Components/Money/Escudos',
  parameters: { layout: 'padded' },
} as Meta;

type Story = StoryObj;

export const Montantes: Story = {
  render: () => (
    <dl className='grid max-w-md grid-cols-[1fr_auto] gap-x-6 gap-y-3 text-sm'>
      <dt>Taxa de emissão</dt>
      <dd className='text-right'>
        <IGRPMoney cents={1250050} />
      </dd>
      <dt>Reembolso</dt>
      <dd className='text-right'>
        <IGRPMoney cents={-35000} />
      </dd>
      <dt>Orçamento anual</dt>
      <dd className='text-right'>
        <IGRPMoney
          cents={125000000}
          showEuros
        />
      </dd>
    </dl>
  ),
};

export const FiguraGrande: Story = {
  render: () => (
    <div className='flex flex-col gap-1'>
      <span className='text-sm text-muted-foreground'>Total a pagar</span>
      <IGRPMoney
        cents={1250000000}
        size='lg'
      />
    </div>
  ),
};

function CampoMontante() {
  const [cents, setCents] = useState<number | null>(1250050);
  return (
    <div className='flex max-w-sm flex-col gap-2'>
      <IGRPCurrencyField
        name='valor'
        label='Valor da taxa'
        helperText='Escreva o valor como número, p. ex. 12500,50'
        value={cents}
        onValueChange={setCents}
      />
      <IGRPCurrencyField
        name='invalido'
        label='Valor do reembolso'
      />
      <IGRPCurrencyField
        name='bloqueado'
        label='Valor aprovado'
        defaultValue={500000}
        disabled
        disabledReason='O pedido já foi aprovado'
      />
      <IGRPCurrencyField
        name='leitura'
        label='Valor fixado'
        defaultValue={1250050}
        helperText='Fixado no despacho de 05/11/2026.'
        readOnly
      />
      <IGRPCurrencyField
        name='limite'
        label='Valor do apoio'
        max={50000000}
        helperText='O máximo para este apoio é 500.000$00.'
      />
    </div>
  );
}

export const Campo: Story = {
  render: () => <CampoMontante />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', {
      name: 'Valor do reembolso em escudos',
    });
    await userEvent.type(field, 'doze');
    await userEvent.tab();
    await expect(field).toHaveAttribute('aria-invalid', 'true');
  },
};
