import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { IGRPStatusBadge } from '@igrp/igrp-framework-react-design-system';

// Canvas «Badge e tag» and decision 2 of 01/12/2026: pending and suspended are warning, expired is
// destructive, review is info. Dot and text, never colour alone.
const meta: Meta<typeof IGRPStatusBadge> = {
  title: 'Components/StatusBadge',
  component: IGRPStatusBadge,
  parameters: { layout: 'padded', a11y: { test: 'error' } },
};

export default meta;
type Story = StoryObj<typeof IGRPStatusBadge>;

const STATUSES = [
  'active',
  'inactive',
  'pending',
  'review',
  'suspended',
  'expired',
  'deleted',
  'error',
  'success',
  'warning',
] as const;

export const AllStatuses: Story = {
  render: () => (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-wrap gap-2'>
        {STATUSES.map((status) => (
          <IGRPStatusBadge
            key={status}
            status={status}
          />
        ))}
      </div>
      <div className='flex flex-wrap gap-2'>
        {STATUSES.map((status) => (
          <IGRPStatusBadge
            key={status}
            status={status}
            gender='f'
          />
        ))}
      </div>
    </div>
  ),
};
