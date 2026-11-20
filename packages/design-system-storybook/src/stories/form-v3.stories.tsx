import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useRef } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { z } from 'zod';
import {
  IGRPButton,
  IGRPForm,
  type IGRPFormHandle,
  IGRPInputText,
  IGRPPageFooter,
} from '@igrp/igrp-framework-react-design-system';

// DS v3, ticket 08: validation on leaving a field, the error summary and the sticky action bar.
export default {
  title: 'Components/Form/Formulário v3',
  parameters: { layout: 'padded' },
} as Meta;

type Story = StoryObj;

const schema = z.object({
  nome: z.string().min(2, 'Use pelo menos 2 caracteres.'),
  email: z.string().email('Indique um email válido, p. ex. nome@dominio.cv.'),
  nif: z.string().regex(/^\d{9}$/, 'Indique os 9 algarismos do NIF.'),
});

function PedidoForm() {
  const formRef = useRef<IGRPFormHandle<typeof schema>>(null);
  return (
    <div className='max-w-xl'>
      <IGRPForm
        schema={schema}
        formRef={formRef}
        defaultValues={{ nome: '', email: '', nif: '' }}
        onSubmit={() => {}}
      >
        <IGRPInputText name='nome' label='Nome' required />
        <IGRPInputText name='email' label='Email' required />
        <IGRPInputText
          name='nif'
          label='NIF'
          inputMode='numeric'
          helperText='9 algarismos'
          required
        />
        <IGRPPageFooter isSticky>
          <span />
          <IGRPButton type='submit'>Guardar</IGRPButton>
        </IGRPPageFooter>
      </IGRPForm>
    </div>
  );
}

export const Repouso: Story = { render: () => <PedidoForm /> };

export const ErroAoSair: Story = {
  render: () => <PedidoForm />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nome = canvas.getByRole('textbox', { name: /Nome/ });
    await userEvent.type(nome, 'A');
    await expect(nome).not.toHaveAttribute('aria-invalid', 'true');
    await userEvent.tab();
    await waitFor(() => expect(nome).toHaveAttribute('aria-invalid', 'true'));
  },
};

export const ResumoDeErros: Story = {
  render: () => <PedidoForm />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('textbox', { name: /Nome/ }), 'Ana Lopes');
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar' }));
    const summary = await canvas.findByRole('region', {
      name: 'Corrija 2 campos para continuar',
    });
    await waitFor(() => expect(summary).toHaveFocus());
  },
};
