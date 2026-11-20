import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  IGRPIdentifierField,
  type IGRPIdentifierLookup,
} from '@igrp/igrp-framework-react-design-system';

// DS v3, ticket 11: identifiers typed by hand, with a search in the registry.
export default {
  title: 'Components/Input/IdentifierField',
  parameters: { layout: 'padded' },
} as Meta;

type Story = StoryObj;

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const found: IGRPIdentifierLookup = async () => {
  await wait(400);
  return {
    status: 'found',
    fields: [
      { label: 'Nome', value: 'Ana Lopes Tavares' },
      { label: 'Data de nascimento', value: '12/03/1988' },
      { label: 'Concelho', value: 'Praia' },
    ],
  };
};

export const Estados: Story = {
  render: () => (
    <div className='grid max-w-3xl grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2'>
      <IGRPIdentifierField
        name='nif'
        label='NIF'
        documentType='nif'
        helperText='9 algarismos'
        lookup={found}
      />
      <IGRPIdentifierField
        name='cni'
        label='CNI'
        documentType='cni'
        defaultValue='1234567'
        lookup={found}
      />
      <IGRPIdentifierField
        name='passaporte'
        label='N.º de passaporte'
        documentType='passport'
        defaultValue='PA1234567'
        lookup={async () => ({ status: 'unverified' })}
      />
      <IGRPIdentifierField
        name='sem-permissao'
        label='NIF (sem permissão para pesquisar)'
        documentType='nif'
      />
    </div>
  ),
};

export const DadosConfirmados: Story = {
  render: () => (
    <div className='max-w-md'>
      <IGRPIdentifierField
        name='nif'
        label='NIF'
        documentType='nif'
        defaultValue='123456789'
        lookup={found}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Pesquisar' }));
    await expect(await canvas.findByText('Ana Lopes Tavares')).toBeInTheDocument();
  },
};

export const PesquisaFalhou: Story = {
  render: () => (
    <div className='max-w-md'>
      <IGRPIdentifierField
        name='nif'
        label='NIF'
        documentType='nif'
        defaultValue='123456789'
        lookup={() => Promise.reject(new Error('503'))}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Pesquisar' }));
    await expect(
      await canvas.findByText('Não foi possível pesquisar. Tente novamente.')
    ).toBeInTheDocument();
  },
};
