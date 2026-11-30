import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { IGRPPhoneField } from '@igrp/igrp-framework-react-design-system';

// DS v3, ticket 13: the calling code apart, +238 first, the number in groups.
export default {
  title: 'Components/Input/PhoneField',
  parameters: { layout: 'padded' },
} as Meta;

type Story = StoryObj;

export const Estados: Story = {
  render: () => (
    <div className='grid max-w-3xl grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2'>
      <IGRPPhoneField
        name='vazio'
        label='Telemóvel'
      />
      <IGRPPhoneField
        name='preenchido'
        label='Telefone do serviço'
        defaultValue='+2382601234'
      />
      <IGRPPhoneField
        name='estrangeiro'
        label='Contacto no estrangeiro'
        defaultValue='+351912345678'
      />
      <IGRPPhoneField
        name='bloqueado'
        label='Telemóvel registado'
        defaultValue='+2389912345'
        disabled
        disabledReason='Confirmado por SMS a 10/11/2026'
      />
      <IGRPPhoneField
        name='leitura'
        label='Telemóvel'
        defaultValue='+2389912345'
        readOnly
      />
    </div>
  ),
};

export const NumeroCurto: Story = {
  render: () => (
    <div className='max-w-sm'>
      <IGRPPhoneField
        name='telemovel'
        label='Telemóvel'
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Telemóvel' });
    await userEvent.type(field, '99123');
    await userEvent.tab();
    await expect(field).toHaveAttribute('aria-invalid', 'true');
  },
};

// The calling code is a searchable list: by name ("Portugal") or by code ("351", "+351").
export const PesquisarIndicativo: Story = {
  render: () => (
    <div className='max-w-sm'>
      <IGRPPhoneField
        name='telemovel'
        label='Telemóvel'
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('combobox', { name: /^Indicativo:/ }));
    // The list opens in a portal, outside the story's canvas.
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.type(page.getByRole('combobox', { name: 'Pesquisar país ou indicativo' }), '351');
    // Wait for the filtered option: Enter right after typing can still pick the first country.
    await userEvent.click(await page.findByRole('option', { name: /Portugal/ }));
    await expect(canvas.getByRole('combobox', { name: /^Indicativo:/ })).toHaveAccessibleName(
      'Indicativo: Portugal +351',
    );
  },
};
