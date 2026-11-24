import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  IGRPDueIndicator,
  IGRPMilestoneStepper,
  IGRPProcessTimeline,
  IGRPTaskCard,
  IGRPTaskDecision,
  IGRPWizard,
} from '@igrp/igrp-framework-react-design-system';
import { useState } from 'react';

// Wave 5 of the canvas survey (docs/ds-v3/refactor/44-onda5-processos.md): processes.

const now = new Date(2026, 10, 7, 10, 0);
const meta: Meta = { title: 'Horizon/Process v3', parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

export const DueIndicator: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <IGRPDueIndicator due="2026-11-10" now={now} />
      <IGRPDueIndicator due="2026-11-07" now={now} />
      <IGRPDueIndicator due="2026-11-05" now={now} />
      <IGRPDueIndicator now={now} />
      <IGRPDueIndicator due="2026-11-10" paused now={now} />
      <IGRPDueIndicator completedAt="2026-11-08" now={now} />
    </div>
  ),
};

const base = { processLabel: 'Pedido de acesso', name: 'Aprovar pelos Recursos Humanos' };

export const TaskCards: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
      <IGRPTaskCard
        now={now}
        onClaim={() => new Promise((r) => setTimeout(r, 1500))}
        task={{ ...base, id: '1', reference: 'PA-2026-0142', due: '2026-11-10', state: 'unassigned', candidateGroup: 'Recursos Humanos' }}
      />
      <IGRPTaskCard
        now={now}
        onOpen={() => {}}
        task={{ ...base, id: '2', reference: 'PA-2026-0139', due: '2026-11-07', state: 'mine', assignee: { name: 'Marta Silva' } }}
      />
      <IGRPTaskCard
        now={now}
        onOpen={() => {}}
        task={{ ...base, id: '3', name: 'Validar pelo chefe de serviço', reference: 'PA-2026-0137', due: '2026-11-10', state: 'other', assignee: { name: 'Rui Tavares' } }}
      />
      <IGRPTaskCard
        now={now}
        onOpen={() => {}}
        task={{ ...base, id: '4', reference: 'PA-2026-0128', due: '2026-11-05', state: 'mine', assignee: { name: 'Marta Silva' } }}
      />
      <IGRPTaskCard
        now={now}
        onOpen={() => {}}
        task={{ ...base, id: '5', name: 'Juntar o despacho de nomeação', reference: 'PA-2026-0121', due: '2026-11-10', state: 'suspended', suspendedReason: 'À espera de um documento do requerente' }}
      />
      <IGRPTaskCard
        now={now}
        onOpen={() => {}}
        task={{ ...base, id: '6', name: 'Validar pelo chefe de serviço', reference: 'PA-2026-0119', completedAt: '2026-11-08', state: 'done', assignee: { name: 'Rui Tavares' }, outcome: 'Deferida por Rui Tavares' }}
      />
    </div>
  ),
};

export const ProcessTimeline: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <IGRPProcessTimeline
        now={now}
        steps={[
          { id: 'a', label: 'Pedido feito', state: 'completed', actor: 'Ana Lopes', at: new Date(2026, 10, 5, 9, 12) },
          { id: 'b', label: 'Validação do chefe de serviço', state: 'completed', outcome: 'Deferida por Rui Tavares', at: new Date(2026, 10, 6, 11, 30) },
          { id: 'c', label: 'Aprovação pelos Recursos Humanos', state: 'current', actor: 'Marta Silva', at: new Date(2026, 10, 5, 10, 0), due: '2026-11-07' },
          { id: 'd', label: 'Atribuição do perfil', state: 'pending', detail: 'Automática, depois da aprovação' },
          { id: 'e', label: 'Concluído', state: 'pending' },
        ]}
      />
    </div>
  ),
};

const phases = [
  { label: 'Pré-admissão', start: '2026-10-20', end: '2026-11-02', done: 3, total: 3 },
  { label: '1.º dia', start: '2026-11-03', end: '2026-11-03', done: 3, total: 3 },
  { label: '1.ª semana', start: '2026-11-04', end: '2026-11-09', done: 1, total: 3 },
  { label: '1.º mês', start: '2026-11-10', end: '2026-12-03', done: 0, total: 4 },
  { label: '3 meses', start: '2026-12-04', end: '2027-02-01', done: 0, total: 1 },
];

export const MilestoneStepper: Story = {
  render: () => <IGRPMilestoneStepper label="Integração de Ana Lopes" phases={phases} today="2026-11-07" />,
};

export const MilestoneStepperLate: Story = {
  render: () => <IGRPMilestoneStepper label="Integração de Ana Lopes" phases={phases} today="2026-11-11" />,
};

const wizardSteps = [
  { id: 'conta', title: 'Dados da conta', description: 'Nome e descrição' },
  { id: 'cliente', title: 'Cliente OAuth', description: 'Cliente do tipo «Máquina»' },
  { id: 'ambitos', title: 'Âmbitos (scopes)', description: 'Permissões da conta', optional: true },
];

function WizardDemo({ orientation }: { orientation: 'auto' | 'vertical' | 'horizontal' }) {
  const [current, setCurrent] = useState('cliente');
  const index = wizardSteps.findIndex((s) => s.id === current);
  const last = index === wizardSteps.length - 1;
  return (
    <IGRPWizard
      steps={wizardSteps}
      current={current}
      onStepChange={setCurrent}
      orientation={orientation}
      stepErrors={current === 'cliente' ? { cliente: 1 } : undefined}
      footer={{
        back: index > 0 ? { onClick: () => setCurrent(wizardSteps[index - 1]!.id) } : undefined,
        cancel: { onClick: () => {} },
        next: last
          ? { label: 'Criar conta', pendingLabel: 'A criar a conta…', onClick: () => new Promise((r) => setTimeout(r, 1500)) }
          : { label: 'Continuar', onClick: () => setCurrent(wizardSteps[index + 1]!.id) },
      }}
    >
      <p>Conteúdo do passo «{wizardSteps[index]!.title}».</p>
    </IGRPWizard>
  );
}

export const Wizard: Story = { render: () => <WizardDemo orientation="auto" /> };
export const WizardHorizontal: Story = { render: () => <WizardDemo orientation="horizontal" /> };

export const TaskDecision: Story = {
  render: () => (
    <div style={{ maxWidth: 560 }}>
      <IGRPTaskDecision
        title="Rui Tavares pede «Gestor de RH» em Gestão de pessoal"
        description="PA-2026-0142 · Aprovação pelos Recursos Humanos"
        outcomes={[
          { id: 'deferir', label: 'Deferir', description: 'O pedido segue para a atribuição do perfil.' },
          { id: 'indeferir', label: 'Indeferir', description: 'O processo termina; o requerente recebe o motivo.' },
          { id: 'info', label: 'Pedir mais informação', description: 'Volta ao requerente; o prazo para até ele responder.' },
        ]}
        reasonRequiredFor={['indeferir', 'info']}
        onComplete={() => new Promise((r) => setTimeout(r, 1500))}
        onSaveDraft={() => {}}
      />
    </div>
  ),
};
