import type { Meta, StoryFn, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import {
  IGRPButton,
  type IGRPButtonProps,
  IGRPIconObject,
} from '@igrp/igrp-framework-react-design-system';

import { fn, within } from 'storybook/test';

const meta = {
  title: 'Components/Button',
  parameters: { a11y: { test: 'error' } },
  component: IGRPButton,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'],
    },
    size: {
      control: 'select',
      options: ['default', 'sm', 'lg', 'icon'],
    },
    showIcon: {
      control: 'boolean',
    },
    iconName: {
      control: 'select',
      options: IGRPIconObject,
    },
    iconPlacement: {
      control: 'select',
      options: ['start', 'end'],
    },
    iconSize: { control: 'number' },
    loading: { control: 'boolean' },
    loadingText: { control: 'text' },
    disabled: { control: 'boolean' },
    className: { control: 'text' },
  },

  args: { onClick: fn() },
  //  args: {
  //   onLogin: fn(),
  //   onLogout: fn(),
  //   onCreateAccount: fn(),
  // },
} satisfies Meta<typeof IGRPButton>;

export default meta;

const Template: StoryFn<IGRPButtonProps> = (args) => (
  <div className='p-4 flex flex-wrap gap-2'>
    <IGRPButton {...args} />
  </div>
);

export const LoadingButtonDemo: StoryFn<IGRPButtonProps> = (args) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 2000);
  };

  return (
    <div className='p-4'>
      <IGRPButton
        {...args}
        loading={isLoading}
        onClick={handleClick}
      >
        {args.children}
      </IGRPButton>
    </div>
  );
};
LoadingButtonDemo.args = { children: 'Click to Load' };

export const AllVariants: StoryFn<IGRPButtonProps> = (args) => (
  <div className='p-4 flex flex-wrap gap-2'>
    <IGRPButton
      {...args}
      variant='default'
    >
      Default
    </IGRPButton>
    <IGRPButton
      {...args}
      variant='destructive'
    >
      Destructive
    </IGRPButton>
    <IGRPButton
      {...args}
      variant='outline'
    >
      Outline
    </IGRPButton>
    <IGRPButton
      {...args}
      variant='secondary'
    >
      Secondary
    </IGRPButton>
    <IGRPButton
      {...args}
      variant='ghost'
    >
      Ghost
    </IGRPButton>
    <IGRPButton
      {...args}
      variant='link'
    >
      Link
    </IGRPButton>
  </div>
);

// Pseudo-states (storybook-addon-pseudo-states): the hover, pressed and keyboard-focus
// looks of every variant, which the browser cannot hold from a tool.
export const Hover: StoryFn<IGRPButtonProps> = AllVariants.bind({});
Hover.parameters = { pseudo: { hover: true } };

export const Pressed: StoryFn<IGRPButtonProps> = AllVariants.bind({});
Pressed.parameters = { pseudo: { hover: true, active: true } };

export const FocusVisible: StoryFn<IGRPButtonProps> = AllVariants.bind({});
FocusVisible.parameters = { pseudo: { focusVisible: true } };

export const AllSizes: StoryFn<IGRPButtonProps> = (args) => (
  <div className='p-4 flex flex-wrap items-center gap-2'>
    <IGRPButton
      {...args}
      size='sm'
    >
      Small
    </IGRPButton>
    <IGRPButton {...args}>Default</IGRPButton>
    <IGRPButton
      {...args}
      size='lg'
    >
      Large
    </IGRPButton>
    <IGRPButton
      {...args}
      size='icon'
      aria-label='Icon Button'
    >
      <span className='sr-only'>Icon</span>
    </IGRPButton>
  </div>
);

export const Default: StoryObj<IGRPButtonProps> = {
  render: Template,
  args: {
    children: 'Default Button',
  },
};

export const WithIcon: StoryObj<IGRPButtonProps> = {
  render: Template,
  args: {
    children: 'Button with Icon',
    showIcon: true,
    iconName: 'ArrowRight',
    iconPlacement: 'start',
  },
};

export const IconAtEnd: StoryObj<IGRPButtonProps> = {
  render: Template,
  args: {
    children: 'Icon at End',
    showIcon: true,
    iconName: 'ArrowRight',
    iconPlacement: 'end',
  },
};

export const IconButton: StoryObj<IGRPButtonProps> = {
  render: Template,
  args: {
    size: 'icon',
    iconName: 'Plus',
    'aria-label': 'Add item',
  },
};

export const Loading: StoryObj<IGRPButtonProps> = {
  render: Template,
  args: {
    children: 'Loading State',
    loading: true,
  },
};

export const LoadingWithText: StoryObj<IGRPButtonProps> = {
  render: Template,
  args: {
    children: 'Submit',
    loading: true,
    loadingText: 'Processing...',
  },
};

export const LoadingIconButton: StoryObj<IGRPButtonProps> = {
  render: Template,
  args: {
    size: 'icon',
    iconName: 'Check',
    loading: true,
    'aria-label': 'Loading',
  },
};

export const DisabledButton: StoryObj<IGRPButtonProps> = {
  render: Template,
  args: {
    children: 'Disabled Button',
    disabled: true,
  },
};

// Canvas «Botão»: disabled is always `aria-disabled` (focusable); the reason opens in a tooltip
// after 300 ms or on focus, and shows as text under the button below 768 px.
export const DisabledWithReason: StoryObj<IGRPButtonProps> = {
  render: () => (
    <div className='flex flex-wrap items-start gap-2 p-4'>
      <IGRPButton
        disabled
        disabledReason='Preencha os campos obrigatórios antes de submeter.'
      >
        Submeter pedido
      </IGRPButton>
      <IGRPButton
        variant='outline'
        disabled
        disabledReason='Só o responsável do processo pode exportar.'
      >
        Exportar
      </IGRPButton>
    </div>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    within(canvasElement).getByRole('button', { name: 'Submeter pedido' }).focus();
  },
};

// The label stays in the button, hidden, under the spinner and text: the width does not change.
export const LoadingKeepsWidth: StoryObj<IGRPButtonProps> = {
  render: () => (
    <div className='flex flex-wrap items-start gap-2 p-4'>
      <IGRPButton>Guardar alterações</IGRPButton>
      <IGRPButton
        loading
        loadingText='A guardar…'
      >
        Guardar alterações
      </IGRPButton>
    </div>
  ),
};

export const LoadingDemo: StoryObj<IGRPButtonProps> = {
  render: Template,
  args: {
    children: 'Click to Load',
    loadingText: 'Loading...',
    showIcon: true,
    iconName: 'RefreshCw',
  },
};

export const Variants: StoryObj<IGRPButtonProps> = {
  render: Template,
  args: { children: 'Variant' },
};

export const Sizes: StoryObj<IGRPButtonProps> = {
  render: Template,
  args: { children: 'Size' },
};

/**
 * DS v4 ticket 03: the destructive button is solid #B42318 with white text in both
 * themes. Gated at 'error' (the file-level 'todo' covers other variants' backlog).
 */
export const DestructiveStates: StoryObj<IGRPButtonProps> = {
  parameters: { a11y: { test: 'error' } },
  render: () => (
    <div className='p-4 flex flex-wrap gap-2'>
      <IGRPButton variant='destructive'>Eliminar utilizador</IGRPButton>
      <IGRPButton
        variant='destructive'
        showIcon
        iconName='Trash2'
      >
        Eliminar documento
      </IGRPButton>
      <IGRPButton
        variant='destructive'
        size='icon'
        iconName='Trash2'
        aria-label='Eliminar linha'
      />
      <IGRPButton
        variant='destructive'
        loading
        loadingText='A eliminar…'
      >
        Eliminar utilizador
      </IGRPButton>
      <IGRPButton
        variant='destructive'
        disabled
      >
        Eliminar utilizador
      </IGRPButton>
    </div>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    within(canvasElement).getAllByRole('button', { name: 'Eliminar utilizador' })[0]?.focus();
  },
};
