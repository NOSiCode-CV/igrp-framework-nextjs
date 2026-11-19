import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import {
  IGRPButton,
  IGRPInputNumber,
  IGRPInputPassword,
  IGRPInputPhone,
  IGRPInputText,
  IGRPTextarea,
} from '@igrp/igrp-framework-react-design-system';

// DS v4, ticket 07: the states of the text-field family from the boards.
export default {
  title: 'Components/Input/Campo v4',
  parameters: { layout: 'padded' },
} as Meta;

type Story = StoryObj;

export const Estados: Story = {
  render: () => (
    <div className='grid max-w-3xl grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2'>
      <IGRPInputText
        name='nome'
        label='Nome'
        helperText='Como consta no documento'
      />
      <IGRPInputText
        name='email'
        label='Email'
        defaultValue='ana@exemplo'
        error='Escreva um email válido'
      />
      <IGRPInputText
        name='nif'
        label='NIF'
        inputMode='numeric'
        autoComplete='off'
        maxLength={9}
        defaultValue='012345678'
        helperText='9 algarismos'
      />
      <IGRPInputText
        name='processo'
        label='N.º de processo'
        defaultValue='2026/00431'
        disabled
        disabledReason='Atribuído pelo sistema ao registar o pedido'
      />
      <IGRPInputNumber
        name='quantidade'
        label='Quantidade'
        defaultValue={3}
        disabled
        disabledReason='O pedido já foi aprovado'
      />
      <IGRPInputPassword
        name='senha'
        label='Palavra-passe'
        error='Tem de ter pelo menos 8 caracteres'
      />
      <IGRPInputPhone
        name='telefone'
        label='Telefone'
        defaultCountry='CV'
        helperText='Usado só para avisos'
      />
      <IGRPInputText
        name='codigo'
        label='Código postal'
        disabled
        defaultValue='7600'
      />
      <IGRPTextarea
        name='observacoes'
        label='Observações'
        className='sm:col-span-2'
        disabled
        disabledReason='Só o gestor do processo pode escrever observações'
      />
    </div>
  ),
};

function ErroNaoSaltaDemo() {
  const [error, setError] = useState<string>();

  return (
    <div className='flex max-w-sm flex-col gap-2'>
      <IGRPInputText
        name='nif-erro'
        label='NIF'
        inputMode='numeric'
        error={error}
      />
      <div className='flex gap-2'>
        <IGRPButton
          type='button'
          variant='outline'
          onClick={() => setError((e) => (e ? undefined : 'Escreva os 9 algarismos'))}
        >
          Validar
        </IGRPButton>
        <IGRPButton type='button'>Guardar</IGRPButton>
      </div>
    </div>
  );
}

export const ErroNaoSalta: Story = {
  render: () => <ErroNaoSaltaDemo />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const guardar = canvas.getByRole('button', { name: 'Guardar' });
    const before = guardar.getBoundingClientRect().top;

    await step('o erro aparece, ligado ao campo', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Validar' }));
      const nif = canvas.getByRole('textbox', { name: 'NIF' });
      await expect(nif).toHaveAccessibleDescription('Escreva os 9 algarismos');
    });

    await step('o botão Guardar não sai do sítio', async () => {
      await expect(guardar.getBoundingClientRect().top).toBe(before);
    });
  },
};

export const DesativadoComMotivo: Story = {
  render: () => (
    <div className='max-w-sm'>
      <IGRPInputText
        name='nif-bloqueado'
        label='NIF'
        defaultValue='123456789'
        disabled
        disabledReason='Confirmado pelo serviço de identificação'
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const nif = canvas.getByRole('textbox', { name: 'NIF' });
    await expect(nif).toHaveFocus();
    await expect(nif).toHaveAttribute('aria-disabled', 'true');
    await expect(nif).toHaveAccessibleDescription('Confirmado pelo serviço de identificação');
  },
};

// A field without a label sits in a row next to a button (chat, toolbar search): no reserved line.
export const EmLinha: Story = {
  render: () => (
    <div
      data-testid='linha'
      className='flex max-w-md gap-2'
    >
      <IGRPInputText
        name='mensagem'
        aria-label='Mensagem'
        placeholder='Escreva uma mensagem'
        className='flex-1'
      />
      <IGRPButton type='button'>Enviar</IGRPButton>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Mensagem' });
    const enviar = canvas.getByRole('button', { name: 'Enviar' });
    // The row is only as tall as its controls: nothing is reserved under the input.
    const row = canvasElement.querySelector('[data-testid="linha"]')!;
    const tallest = Math.max(
      input.getBoundingClientRect().height,
      enviar.getBoundingClientRect().height,
    );
    await expect(row.getBoundingClientRect().height).toBe(tallest);
  },
};
