import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  Button,
  IGRPIcon,
  Input,
  Label,
  NativeSelect,
  NativeSelectOption,
} from '@igrp/igrp-framework-react-design-system';

/**
 * R35, canvas «Densidade»: a screen picks its density with `data-density` on its container.
 * Controls are 32 / 36 / 44 px, the text stays 14 px. Below 768 px every column is comfortable.
 */
export default {
  title: 'Foundations/Density',
  parameters: { layout: 'padded', a11y: { test: 'error' } },
} as Meta;

const DENSITIES = ['compact', 'normal', 'comfortable'] as const;

export const SideBySide: StoryObj = {
  name: 'Side by side',
  render: () => (
    <div className='grid gap-8 md:grid-cols-3'>
      {DENSITIES.map((density) => (
        <section
          key={density}
          data-density={density}
          className='flex flex-col gap-(--field-gap)'
        >
          <h2 className='text-sm font-semibold'>{density}</h2>
          <div className='flex flex-col gap-2'>
            <Label htmlFor={`name-${density}`}>Nome</Label>
            <Input
              id={`name-${density}`}
              placeholder='Maria Silva'
            />
          </div>
          <div className='flex flex-col gap-2'>
            <Label htmlFor={`state-${density}`}>Estado</Label>
            <NativeSelect id={`state-${density}`}>
              <NativeSelectOption value='ativo'>Ativo</NativeSelectOption>
              <NativeSelectOption value='inativo'>Inativo</NativeSelectOption>
            </NativeSelect>
          </div>
          <div className='flex items-center gap-2'>
            <Button>Guardar</Button>
            <Button
              variant='outline'
              size='icon'
              aria-label={`Pesquisar (${density})`}
            >
              <IGRPIcon iconName='Search' />
            </Button>
          </div>
        </section>
      ))}
    </div>
  ),
};
