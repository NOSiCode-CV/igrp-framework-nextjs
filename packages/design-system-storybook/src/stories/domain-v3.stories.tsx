import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  IGRPAssignmentDialog,
  IGRPAuthCardLayout,
  IGRPBrandLockup,
  IGRPButton,
  IGRPChartCard,
  IGRPEntitySwitcher,
  IGRPInputText,
  IGRPScopedPickerDialog,
  IGRPVerticalBarChart,
} from '@igrp/igrp-framework-react-design-system';
import { useState } from 'react';

// Wave 6 of the canvas survey, round 1 (docs/ds-v3/refactor/47-onda6-ronda1.md).

const meta: Meta = { title: 'Horizon/Domain v3', parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const portal = [180, 195, 210, 188, 220, 150, 140];
const table = { columns: days, rows: [{ label: 'Portal', values: portal }], total: true };

const chart = (
  <IGRPVerticalBarChart
    data={days.map((d, i) => ({ dia: d, entradas: portal[i] }))}
    bars={[{ dataKey: 'entradas', name: 'Entradas' }]}
    categoryKey="dia"
  />
);

export const ChartCard: Story = {
  render: () => (
    <div style={{ maxWidth: 640 }}>
      <IGRPChartCard title="Entradas no portal" description="1.283 na semana · pico na sexta" table={table}>
        {chart}
      </IGRPChartCard>
    </div>
  ),
};

export const ChartCardStates: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 640 }}>
      <IGRPChartCard title="Entradas no portal" status="empty" table={table} empty={{ title: 'Ainda não há entradas', description: 'Escolha outro intervalo de datas.' }}>
        {chart}
      </IGRPChartCard>
      <IGRPChartCard title="Entradas no portal" status="error" table={table} error={{ onRetry: () => {} }}>
        {chart}
      </IGRPChartCard>
    </div>
  ),
};

const departments = [
  { value: 'rh', label: 'Recursos Humanos' },
  { value: 'fin', label: 'Finanças' },
  { value: 'at', label: 'Atendimento' },
];
type Profile = { id: string; name: string; description?: string };
const profiles: Record<string, Profile[]> = {
  rh: [
    { id: 'gestor', name: 'Gestor', description: 'Gere utilizadores e perfis do departamento' },
    { id: 'leitor', name: 'Leitor' },
    { id: 'formador', name: 'Formador', description: 'Gere ações de formação' },
  ],
  fin: [{ id: 'tesoureiro', name: 'Tesoureiro', description: 'Aprova pagamentos' }],
  at: [],
};

export const ScopedPicker: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    const [scope, setScope] = useState<string>();
    return (
      <>
        <IGRPButton onClick={() => setOpen(true)}>Atribuir perfis</IGRPButton>
        <IGRPScopedPickerDialog
          open={open}
          onOpenChange={setOpen}
          title="Atribuir perfis a Rui Tavares"
          scopeLabel="Departamento"
          scopes={departments}
          scope={scope}
          onScopeChange={setScope}
          items={scope ? profiles[scope]! : []}
          getId={(p) => p.id}
          getLabel={(p) => p.name}
          getDescription={(p) => p.description}
          selected={[]}
          onConfirm={() => new Promise((r) => setTimeout(r, 1000))}
          confirmLabel={(n) => (n === 1 ? 'Atribuir perfil' : 'Atribuir perfis')}
        />
      </>
    );
  },
};

export const AssignmentDialog: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    const [scope, setScope] = useState<string>('rh');
    return (
      <>
        <IGRPButton onClick={() => setOpen(true)}>Atribuir perfis</IGRPButton>
        <IGRPAssignmentDialog
          open={open}
          onOpenChange={setOpen}
          title="Atribuir perfis a Tânia dos Santos"
          description="Escolha o departamento e os perfis. Pode limitar a validade."
          scopeLabel="Departamento"
          scopes={departments}
          scope={scope}
          onScopeChange={setScope}
          items={profiles[scope] ?? []}
          getId={(p) => p.id}
          getLabel={(p) => p.name}
          getDescription={(p) => p.description}
          selected={[]}
          assigned={['gestor']}
          showValidity
          showReason
          onConfirm={() => new Promise((r) => setTimeout(r, 1000))}
          confirmLabel="Atribuir perfis"
        />
      </>
    );
  },
};

const entities = [
  { id: 'nosi', name: 'NOSi', shortName: 'NO' },
  { id: 'dne', name: 'Direção Nacional de Educação', shortName: 'DN' },
  { id: 'cmp', name: 'Câmara Municipal da Praia', shortName: 'CP' },
];

export const BrandAndEntity: Story = {
  render: function Render() {
    const [current, setCurrent] = useState('nosi');
    return (
      <div style={{ display: 'grid', gap: 24, maxWidth: 320 }}>
        <IGRPBrandLockup appName="Centro de Aplicações" entity={{ name: 'Entidade A', unit: 'Direção de Serviços' }} />
        <IGRPBrandLockup appName="Centro de Aplicações" showWordmark />
        <IGRPEntitySwitcher entities={entities} currentId={current} onEntityChange={setCurrent} />
        <IGRPEntitySwitcher entities={entities.slice(0, 1)} currentId="nosi" />
      </div>
    );
  },
};

export const AuthCard: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <IGRPAuthCardLayout
      brand={{ name: 'Centro de Aplicações' }}
      controls={<span>PT</span>}
      eyebrow="Convite de Marta Silva · Ministério das Finanças"
      title="Criar a sua conta"
      steps={[
        { id: 'a', title: 'Email' },
        { id: 'b', title: 'Dados' },
        { id: 'c', title: 'Confirmar' },
      ]}
      current="b"
      required
      footer={<IGRPButton className="w-full">Continuar</IGRPButton>}
    >
      <IGRPInputText name="nome" label="Nome completo" required />
    </IGRPAuthCardLayout>
  ),
};

export const AuthCardError: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <IGRPAuthCardLayout
      brand={{ name: 'Centro de Aplicações' }}
      eyebrow="Convite"
      title="Este convite já não é válido"
      error="O convite expirou a 28/10/2026. Peça a Marta Silva que o reenvie; o novo convite chega ao mesmo email."
      footer={<IGRPButton variant="outline" className="w-full">Iniciar sessão</IGRPButton>}
    >
      <p>Se já criou a conta com este convite, inicie sessão.</p>
    </IGRPAuthCardLayout>
  ),
};
