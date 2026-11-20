import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  IGRPAddressField,
  type IGRPTerritoryIsland,
} from '@igrp/igrp-framework-react-design-system';

// DS v3, ticket 14: an address by island, municipality and parish.
export default {
  title: 'Components/Input/AddressField',
  parameters: { layout: 'padded' },
} as Meta;

type Story = StoryObj;

// A few real places; an app gets the full lists from its territorial service.
const territory: IGRPTerritoryIsland[] = [
  {
    value: 'ST',
    label: 'Santiago',
    municipalities: [
      {
        value: 'PR',
        label: 'Praia',
        parishes: [{ value: 'NSG', label: 'Nossa Senhora da Graça' }],
      },
      {
        value: 'SC',
        label: 'Santa Catarina',
        parishes: [
          { value: 'SCF', label: 'Santa Catarina' },
          { value: 'SSM', label: 'São Salvador do Mundo' },
        ],
      },
    ],
  },
  {
    value: 'BV',
    label: 'Boa Vista',
    municipalities: [
      {
        value: 'BVM',
        label: 'Boa Vista',
        parishes: [
          { value: 'SI', label: 'Santa Isabel' },
          { value: 'SJB', label: 'São João Baptista' },
        ],
      },
    ],
  },
];

export const Vazia: Story = {
  render: () => (
    <div className='max-w-3xl'>
      <IGRPAddressField name='morada' label='Morada' territory={territory} required />
    </div>
  ),
};

export const OpcaoUnica: Story = {
  render: () => (
    <div className='max-w-3xl'>
      <IGRPAddressField name='morada' label='Morada' territory={territory} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Ilha' }), 'BV');
    await expect(canvas.getByRole('combobox', { name: 'Concelho' })).toHaveValue('BVM');
  },
};

export const ForaDeCaboVerde: Story = {
  render: () => (
    <div className='max-w-3xl'>
      <IGRPAddressField
        name='morada'
        label='Morada'
        territory={territory}
        defaultValue={{ abroad: true, country: 'Portugal', city: 'Lisboa', address: 'Rua Augusta, 10' }}
      />
    </div>
  ),
};

export const SoLeitura: Story = {
  render: () => (
    <IGRPAddressField
      name='morada'
      label='Morada'
      territory={territory}
      readOnly
      defaultValue={{ abroad: false, island: 'ST', municipality: 'PR', parish: 'NSG' }}
    />
  ),
};
