import type { CSSProperties, ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  Button,
  Checkbox,
  Field,
  FieldContent,
  FieldLabel,
  FieldTitle,
  IGRPInputAddOn,
  IGRPInputPhone,
  IGRPMenubar,
  IGRPMenubarMenu,
  IGRPMenubarTrigger,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  Switch,
} from '@igrp/igrp-framework-react-design-system';

/**
 * R02: one focus ring everywhere — 2px of --focus-ring with a 2px gap — that an entity
 * accent (an app overriding --primary) never changes, and one ring around a composite control.
 * The play functions read the computed outline in a real browser, so they also run under the
 * axe passes in both themes and at 375px.
 */
export default {
  title: 'Foundations/Focus Ring',
  parameters: { layout: 'padded' },
} as Meta;

/** An app's entity accent: it overrides --primary and nothing else. */
const ENTITY_ACCENT = { '--primary': 'oklch(0.52 0.19 30)' } as CSSProperties;

function Controls({ label }: { label: string }) {
  return (
    <div className='flex flex-wrap items-center gap-4'>
      <Button>{`Guardar ${label}`}</Button>
      <Input aria-label={`Nome ${label}`} className='w-48' />
      <Checkbox aria-label={`Aceito ${label}`} />
      <Switch aria-label={`Ativo ${label}`} />
    </div>
  );
}

function Section({ title, children, style }: { title: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <section style={style} className='flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground'>
      <h2 className='text-sm font-semibold'>{title}</h2>
      {children}
    </section>
  );
}

/** The colour --focus-ring resolves to on this page, read through a probe element. */
function focusRingColour(root: HTMLElement) {
  const probe = document.createElement('span');
  probe.style.color = 'var(--focus-ring)';
  root.append(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
}

function expectRing(el: Element, colour: string) {
  const s = getComputedStyle(el);
  expect({ style: s.outlineStyle, width: s.outlineWidth, offset: s.outlineOffset, colour: s.outlineColor }).toEqual({
    style: 'solid',
    width: '2px',
    offset: '2px',
    colour,
  });
}

const expectNoRing = (el: Element) => expect(getComputedStyle(el).outlineStyle).toBe('none');

/** Tab until `target` has keyboard focus. */
async function tabTo(target: HTMLElement) {
  for (let i = 0; i < 20 && document.activeElement !== target; i++) await userEvent.tab();
  expect(target).toHaveFocus();
  expect(target.matches(':focus-visible')).toBe(true);
}

export const SameRingUnderAnEntityAccent: StoryObj = {
  name: 'Same ring under an entity accent',
  render: () => (
    <div className='flex max-w-3xl flex-col gap-4'>
      <Section title='Acento por omissão'>
        <Controls label='padrão' />
      </Section>
      <Section title='Acento da entidade' style={ENTITY_ACCENT}>
        <Controls label='entidade' />
      </Section>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const colour = focusRingColour(canvasElement);

    // The accent really is applied: the primary button changes colour…
    const plain = canvas.getByRole('button', { name: 'Guardar padrão' });
    const accented = canvas.getByRole('button', { name: 'Guardar entidade' });
    expect(getComputedStyle(accented).backgroundColor).not.toBe(getComputedStyle(plain).backgroundColor);

    // …and every control still gets the same ring.
    for (const label of ['padrão', 'entidade']) {
      for (const el of [
        canvas.getByRole('button', { name: `Guardar ${label}` }),
        canvas.getByRole('textbox', { name: `Nome ${label}` }),
        canvas.getByRole('checkbox', { name: `Aceito ${label}` }),
        canvas.getByRole('switch', { name: `Ativo ${label}` }),
      ]) {
        await tabTo(el);
        expectRing(el, colour);
      }
    }
  },
};

export const OneRingAroundACompositeControl: StoryObj = {
  name: 'One ring around a composite control',
  render: () => (
    <div className='flex max-w-md flex-col gap-6'>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label='Endereço' placeholder='exemplo.cv' />
      </InputGroup>

      <FieldLabel htmlFor='focus-ring-terms'>
        <Field orientation='horizontal'>
          <Checkbox id='focus-ring-terms' aria-labelledby='focus-ring-terms-title' />
          <FieldContent>
            <FieldTitle id='focus-ring-terms-title'>Aceito os termos</FieldTitle>
          </FieldContent>
        </Field>
      </FieldLabel>

      <IGRPInputPhone name='focus-ring-phone' label='Telefone' />

      <IGRPMenubar>
        <IGRPMenubarMenu>
          <IGRPMenubarTrigger>Ficheiro</IGRPMenubarTrigger>
        </IGRPMenubarMenu>
      </IGRPMenubar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const colour = focusRingColour(canvasElement);

    const address = canvas.getByRole('textbox', { name: 'Endereço' });
    await tabTo(address);
    expectRing(address.closest('[data-slot="input-group"]')!, colour);
    expectNoRing(address);

    const terms = canvas.getByRole('checkbox', { name: 'Aceito os termos' });
    await tabTo(terms);
    expectRing(terms.closest('[data-slot="field-label"]')!, colour);
    expectNoRing(terms);

    const phone = canvas.getByRole('textbox', { name: 'Telefone' });
    await tabTo(phone);
    // The calling-code picker and the number are separate boxes (canvas «Morada e telefone»), each with its own ring.
    expectRing(phone, colour);
    expectNoRing(phone.parentElement!);

    const menu = canvas.getByRole('menuitem', { name: 'Ficheiro' });
    await tabTo(menu);
    expectRing(menu, colour);
  },
};

export const OneRingAroundAnInputWithAddOn: StoryObj = {
  name: 'One ring around an input with add-on',
  // Same known button-name backlog as the IGRPInputAddOn stories (the select trigger has no name).
  parameters: { a11y: { test: 'todo' } },
  render: () => (
    <div className='max-w-md'>
      <IGRPInputAddOn
        name='focus-ring-addon'
        label='Valor'
        options={[
          { value: 'cve', label: 'CVE' },
          { value: 'eur', label: 'EUR' },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const value = canvas.getByRole('textbox', { name: 'Valor' });
    await tabTo(value);
    expectRing(value.parentElement!, focusRingColour(canvasElement));
    expectNoRing(value);
  },
};
