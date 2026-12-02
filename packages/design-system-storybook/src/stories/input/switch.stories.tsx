import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import {
  IGRPSwitch,
  type IGRPSwitchProps,
  Button,
} from '@igrp/igrp-framework-react-design-system';

const meta: Meta<typeof IGRPSwitch> = {
  title: 'Components/Switch',
  component: IGRPSwitch,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    name: { control: 'text' },
    label: { control: 'text' },
    helperText: { control: 'text' },
    required: { control: 'boolean' },
    error: { control: 'text' },    
    checked: {
      control: 'boolean',
    },
    onCheckedChange: { action: 'onCheckedChange' },
  },
  args: {
    label: 'Enable Notifications',
    helperText: 'Toggle to enable email alerts',
    required: false,
  },
};
export default meta;

type Story = StoryObj<typeof IGRPSwitch>;

function StoryContainer({ children }: { children: React.ReactNode }) {
  return <div className='p-6 flex flex-col gap-4 border rounded-lg px-12'>{children}</div>;
}

function StandaloneComponent(args: IGRPSwitchProps) {
  const [checked, setChecked] = useState(false);

  return (
    <StoryContainer>
      <IGRPSwitch
        {...args}
        checked={checked}
        onCheckedChange={setChecked}
      />
      <p className='text-sm'>
        Checked state: <strong>{checked ? 'true' : 'false'}</strong>
      </p>
    </StoryContainer>
  );
}

export const Standalone: Story = {
  name: 'Standalone (Controlled)',
  render: (args) => <StandaloneComponent {...args} />,
};

function InsideFormComponent(args: IGRPSwitchProps) {
  const form = useForm({
    defaultValues: {
      [args.name || 'notifications']: true,
    },
  });

  const onSubmit = (data: unknown) => {
    alert(JSON.stringify(data, null, 2));
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <StoryContainer>
          <IGRPSwitch {...args} />
          <Button type='submit'>Submit</Button>
        </StoryContainer>
      </form>
    </FormProvider>
  );
}

export const InsideForm: Story = {
  name: 'Inside React Hook Form',
  render: (args) => <InsideFormComponent {...args} />,
  args: {
    name: 'notifications',
    label: 'Receive Email Alerts',
    required: true,
    helperText: 'Allow us to send you updates.',
  },
};

function WithErrorComponent(args: IGRPSwitchProps) {
  return (
    <StoryContainer>
      <IGRPSwitch {...args} />
    </StoryContainer>
  );
}

export const WithError: Story = {
  name: 'With Error Message',
  render: (args) => <WithErrorComponent {...args} />,
  args: {
    name: 'terms',
    label: 'Accept Terms & Conditions',
    error: 'You must agree before proceeding.',
    checked: false,
    helperText: '',
  },
};

// --- Saves on change (DS v4): never next to a Save button. ---

const SAVE_DOCS =
  'With `onSave` the switch saves the moment it changes: the row is `aria-busy` and says «A guardar…» while saving, «Preferência guardada.» after, and on failure it reverts and shows the reason. Never use it in a form with a Save button — use `IGRPCheckbox` there.';

function SaveRow(args: IGRPSwitchProps) {
  return (
    <StoryContainer>
      <IGRPSwitch {...args} />
    </StoryContainer>
  );
}

export const SavesOnChange: Story = {
  name: 'Saves on change — saved',
  parameters: { docs: { description: { story: SAVE_DOCS } } },
  render: (args) => <SaveRow {...args} />,
  args: {
    name: 'email-alerts',
    label: 'Alertas por email',
    helperText: 'Receba um email quando um pedido mudar de estado.',
    onSave: () => new Promise((resolve) => setTimeout(resolve, 300)),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('switch'));
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Preferência guardada.'));
  },
};

export const Saving: Story = {
  name: 'Saves on change — saving',
  parameters: { docs: { description: { story: SAVE_DOCS } } },
  render: (args) => <SaveRow {...args} />,
  args: {
    ...SavesOnChange.args,
    onSave: () => new Promise(() => {}),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('switch'));
    await expect(canvas.getByRole('group')).toHaveAttribute('aria-busy', 'true');
    await expect(canvas.getByRole('status')).toHaveTextContent('A guardar…');
  },
};

export const SaveFailed: Story = {
  name: 'Saves on change — failed and reverted',
  parameters: { docs: { description: { story: SAVE_DOCS } } },
  render: (args) => <SaveRow {...args} />,
  args: {
    ...SavesOnChange.args,
    onSave: () => Promise.reject('Sem ligação ao servidor. A preferência não mudou.'),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = canvas.getByRole('switch');
    await userEvent.click(control);
    // The save error shows in the row's status region (board «Switch», record 66).
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Sem ligação ao servidor.'));
    await expect(control).toHaveAttribute('aria-checked', 'false');
  },
};
