import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { IGRPInfoTip, IGRPLabel, Input } from '@igrp/igrp-framework-react-design-system';

// DS v3, ticket 15: an «i» button with more information, ported from Astryx's InfoTip.
export default {
  title: 'Components/InfoTip',
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div className='max-w-sm pt-16'>
        <Story />
      </div>
    ),
  ],
} as Meta;

type Story = StoryObj;

const AJUDA =
  'Usada para calcular a idade na data do pedido. Não é partilhada com outros serviços.';

/**
 * The InfoTip only adds context. What the user needs to fill the field (the format, here)
 * stays in the helper text under it, which is always visible and read with the field.
 */
export const JuntoAoRotulo: Story = {
  render: () => (
    <div className='grid gap-1.5'>
      <div className='flex items-center gap-1'>
        <IGRPLabel
          label='Data de nascimento'
          htmlFor='nascimento'
        />
        <IGRPInfoTip
          label='Data de nascimento'
          content={AJUDA}
        />
      </div>
      <Input
        id='nascimento'
        aria-describedby='nascimento-ajuda'
      />
      <p
        id='nascimento-ajuda'
        className='text-sm text-muted-foreground'
      >
        Formato dd/mm/aaaa.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const button = canvas.getByRole('button', { name: 'Mais informação sobre Data de nascimento' });

    // Focus previews it; Enter pins it; Escape closes it and keeps focus on the button.
    // (Closing on pointer leave needs real pointer moves: Radix ignores the synthetic ones.)
    button.focus();
    await body.findByRole('tooltip');
    await userEvent.keyboard('{Enter}');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('tooltip')).not.toBeInTheDocument());
    expect(button).toHaveFocus();

    // A click pins it with the help showing, so the story ends in the pinned state.
    await userEvent.click(button);
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(await body.findByRole('tooltip')).toHaveTextContent(AJUDA);
  },
};

/** Closed, next to a metric, as in a card header. */
export const Fechado: Story = {
  render: () => (
    <p className='flex items-center gap-1 text-sm font-medium'>
      Tempo médio de resposta
      <IGRPInfoTip
        label='Tempo médio de resposta'
        content='Média dos últimos 30 dias, em dias úteis.'
      />
    </p>
  ),
};
