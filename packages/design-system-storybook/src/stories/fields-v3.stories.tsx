import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  IGRPBanner,
  IGRPBreadcrumb,
  IGRPButton,
  IGRPCodeField,
  IGRPCombobox,
  IGRPCount,
  IGRPDatePickerRange,
  IGRPIconPicker,
  IGRPInputColor,
  IGRPSecretField,
  IGRPSegmentedControl,
  IGRPTag,
  IGRPTagInput,
  IGRPToaster,
  useIGRPToast,
} from '@igrp/igrp-framework-react-design-system';
import { useState } from 'react';

// Wave 4 of the canvas survey (docs/ds-v3/refactor/43-onda4-campos.md): fields and controls.

const meta: Meta = { title: 'Horizon/Fields v3', parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

export const SecretField: Story = {
  render: () => (
    <div style={{ maxWidth: 520 }}>
      <IGRPSecretField label="Segredo do cliente" value="s3cr3t-7f2c9a1b4e8d" />
    </div>
  ),
};

export const CodeField: Story = {
  render: function Render() {
    const [code, setCode] = useState('');
    return (
      <div style={{ maxWidth: 360 }}>
        <IGRPCodeField value={code} onValueChange={setCode} resendSeconds={45} onResend={() => {}} />
      </div>
    );
  },
};

export const SegmentedControl: Story = {
  render: function Render() {
    const [value, setValue] = useState('internal');
    return (
      <IGRPSegmentedControl
        label="Tipo de página"
        showLabel
        value={value}
        onValueChange={setValue}
        options={[
          { value: 'internal', label: 'Página interna' },
          { value: 'external', label: 'Página externa' },
        ]}
      />
    );
  },
};

export const TagsAndCount: Story = {
  render: function Render() {
    const [scopes, setScopes] = useState(['igrp.api.read']);
    return (
      <div style={{ maxWidth: 480, display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          Pendentes <IGRPCount value={3} /> Notificações <IGRPCount value={120} tone="accent" label="notificações" />
          Zero <IGRPCount value={0} />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <IGRPTag onRemove={() => {}}>Gestor</IGRPTag>
          <IGRPTag onRemove={() => {}}>Administrador de entidade</IGRPTag>
          <IGRPTag>Leitor</IGRPTag>
        </div>
        <IGRPTagInput label="Âmbitos (scopes)" required value={scopes} onValueChange={setScopes} maxTags={5} />
      </div>
    );
  },
};

export const Breadcrumb: Story = {
  render: () => (
    <IGRPBreadcrumb
      items={[
        { label: 'Definições', href: '#' },
        { label: 'Contas e serviços', href: '#' },
        { label: 'Clientes OAuth', href: '#' },
        { label: 'Portal do Cidadão — Produção' },
      ]}
    />
  ),
};

const departments = ['Direção-Geral', 'Finanças', 'Recursos Humanos', 'Serviços', 'Informática', 'Atendimento'].map(
  (label) => ({ value: label, label }),
);

export const ComboboxStates: Story = {
  render: () => (
    <div style={{ maxWidth: 320, display: 'grid', gap: 16 }}>
      <IGRPCombobox label="Departamento" options={departments} showSearch />
      <IGRPCombobox label="A carregar" options={[]} loading />
      <IGRPCombobox label="Erro ao carregar" options={[]} loadError={{ onRetry: () => {} }} />
    </div>
  ),
};

export const DateRange: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <IGRPDatePickerRange
        label="Período"
        presets
        confirm
        countBusinessDays
        holidays={[{ date: new Date(2026, 11, 25), name: 'Natal' }]}
      />
    </div>
  ),
};

export const IconPicker: Story = {
  render: function Render() {
    const [icon, setIcon] = useState<string | undefined>('Home');
    return (
      <div style={{ maxWidth: 320 }}>
        <IGRPIconPicker value={icon} onValueChange={setIcon} clearable />
      </div>
    );
  },
};

export const ColorContrast: Story = {
  render: () => (
    <div style={{ maxWidth: 360, display: 'grid', gap: 24 }}>
      <IGRPInputColor label="Cor principal" defaultValue="#0b3d91" contrastWith="#ffffff" />
      <IGRPInputColor label="Cor de destaque" defaultValue="#f5b800" contrastWith="#ffffff" />
    </div>
  ),
};

export const Banners: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <IGRPBanner variant="environment" environment="test" />
      <IGRPBanner variant="maintenance">
        Manutenção no sábado, das 08h00 às 10h00. O Centro de Aplicações fica indisponível nesse período.
      </IGRPBanner>
    </div>
  ),
};

export const RepeatedToast: Story = {
  render: function Render() {
    const { error } = useIGRPToast();
    return (
      <>
        <IGRPToaster />
        <IGRPButton onClick={() => error('Não foi possível concluir a operação.', { id: 'save-client' })}>
          Falhar
        </IGRPButton>
      </>
    );
  },
};
