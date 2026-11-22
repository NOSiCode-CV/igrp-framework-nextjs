import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { IGRPTimestamp } from '@igrp/igrp-framework-react-design-system';

// DS v3, ticket 16: dates as text in Cabo Verde time, ported from Astryx's Timestamp.
export default {
  title: 'Components/Timestamp',
  parameters: { layout: 'padded' },
} as Meta;

type Story = StoryObj;

// Dates are taken when the story renders, so a later test run still sees «há 12 min».
const ago = (now: number, minutes: number) => new Date(now - minutes * 60_000);

/** Relative up to 24 hours, then date and time. */
export const Estados: Story = {
  render: function Render() {
    const [now] = useState(() => Date.now());
    return (
      <ul className='flex flex-col gap-2 text-sm'>
        <li>Agora: <IGRPTimestamp value={ago(now, 0)} /></li>
        <li>Há minutos: <IGRPTimestamp value={ago(now, 12)} /></li>
        <li>Há horas: <IGRPTimestamp value={ago(now, 3 * 60)} /></li>
        <li>Mais de 24 h: <IGRPTimestamp value={ago(now, 26 * 60)} /></li>
        <li>Sempre absoluta: <IGRPTimestamp value={ago(now, 12)} format='absolute' /></li>
      </ul>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const recent = canvas.getByText(/^há 12 min/);
    // The tooltip opens on focus, with the full date.
    await userEvent.tab();
    await userEvent.tab();
    expect(recent).toHaveFocus();
    expect(await within(document.body).findByRole('tooltip')).toHaveTextContent(/de \d{4} às/);
    expect(recent.getAttribute('aria-label')).toMatch(/^há 12 min, /);
  },
};
