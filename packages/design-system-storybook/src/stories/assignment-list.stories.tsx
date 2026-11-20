import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  IGRPAssignmentList,
  type IGRPAssignmentItem,
  IGRPToaster,
} from '@igrp/igrp-framework-react-design-system';

// DS v3, ticket 10: assignments that wait for Save (batch) or save on change (immediate).
export default {
  title: 'Components/AssignmentList',
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div className='max-w-2xl'>
        <Story />
        <IGRPToaster />
      </div>
    ),
  ],
} as Meta;

type Story = StoryObj;

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const perfis: IGRPAssignmentItem[] = [
  { id: 'admin', name: 'Administrador da entidade', assigned: true },
  { id: 'gestor', name: 'Gestor de processos', assigned: false },
  {
    id: 'tecnico',
    name: 'Técnico de atendimento ao público nas lojas do cidadão e balcões descentralizados',
    description: 'Atende e regista pedidos',
    assigned: true,
  },
  { id: 'leitor', name: 'Leitor', assigned: false, description: 'Só consulta' },
];

export const Lote: Story = {
  render: () => (
    <IGRPAssignmentList
      mode='batch'
      label='Perfis'
      items={perfis}
      onSave={() => wait(600)}
    />
  ),
};

export const LoteComAlteracoes: Story = {
  render: () => (
    <IGRPAssignmentList
      mode='batch'
      label='Perfis'
      items={perfis}
      onSave={() => wait(600)}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox', { name: /Gestor de processos/ }));
    await expect(canvas.getByText('1 alteração por guardar')).toBeInTheDocument();
  },
};

export const Imediato: Story = {
  render: () => (
    <IGRPAssignmentList
      mode='immediate'
      label='Notificações'
      items={[
        { id: 'email', name: 'Receber avisos por email', assigned: true },
        { id: 'sms', name: 'Receber avisos por SMS', assigned: false },
        { id: 'resumo', name: 'Resumo semanal', assigned: false },
      ]}
      onToggle={(id) => (id === 'sms' ? wait(600).then(() => Promise.reject(new Error('rede'))) : wait(600))}
    />
  ),
};

export const ACarregar: Story = {
  render: () => (
    <IGRPAssignmentList mode='batch' label='Perfis' items={[]} loading onSave={() => wait(0)} />
  ),
};

export const SemResultados: Story = {
  render: () => (
    <IGRPAssignmentList mode='batch' label='Perfis' items={perfis} onSave={() => wait(0)} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Pesquisar em Perfis' }), 'xyz');
    await expect(canvas.getByText('Sem resultados para «xyz».')).toBeInTheDocument();
  },
};
