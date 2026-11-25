import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  IGRPAuditLog,
  IGRPCaseFile,
  IGRPCaseFileDocuments,
  IGRPCaseFileNotes,
  IGRPReceipt,
  IGRPSortableList,
  IGRPTreeView,
  IGRPWorkQueue,
  type IGRPTreeViewItem,
} from '@igrp/igrp-framework-react-design-system';
import { useState } from 'react';

// Wave 6 of the canvas survey, round 2 (docs/ds-v3/refactor/48-onda6-ronda2.md).

const meta: Meta = { title: 'Horizon/Domain v3 Round 2', parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

export const AuditLog: Story = {
  render: () => (
    <div style={{ maxWidth: 720 }}>
      <IGRPAuditLog
        variant="page"
        onExport={() => {}}
        filterSummary="Últimos 7 dias · sem filtros"
        toolbar={<p>Filtros da app: período, utilizador, entidade.</p>}
        events={[
          {
            id: '1',
            at: '2026-11-10T10:42:00Z',
            actor: { name: 'Marta Silva' },
            action: 'alterou o perfil de',
            target: 'Ana Lopes',
            changes: [
              { field: 'Perfil', before: 'Leitor', after: 'Gestor' },
              { field: 'Válido até', before: null, after: '31/12/2026' },
            ],
            reason: 'Mudança de funções',
            result: 'success',
          },
          { id: '2', at: '2026-11-10T09:15:00Z', actor: { name: 'Rui Tavares' }, action: 'convidou', target: 'tania.santos@gov.cv', result: 'success' },
          { id: '4', at: '2026-11-10T08:57:00Z', actor: { name: 'Anónimo' }, action: 'Acesso negado', target: '/api/users', result: 'denied' },
          { id: '3', at: '2026-11-09T16:03:00Z', actor: { name: 'Ana Lopes' }, action: 'criou o departamento', target: 'Finanças' },
        ]}
        hasMore
        onLoadMore={() => {}}
      />
    </div>
  ),
};

type Task = { id: string; title: string; ref: string; holder: { name: string; isMe?: boolean } | null };
const tasks: Task[] = [
  { id: 'a', title: 'Aprovar acesso de Rui Tavares', ref: 'PA-2026-0142', holder: null },
  { id: 'b', title: 'Validar perfil de Ana Lopes', ref: 'PA-2026-0139', holder: { name: 'Marta Silva' } },
  { id: 'c', title: 'Rever convite de Tânia dos Santos', ref: 'PA-2026-0137', holder: { name: 'Eu', isMe: true } },
];

export const WorkQueue: Story = {
  render: function Render() {
    const [selected, setSelected] = useState<string | null>(null);
    const [items, setItems] = useState(tasks);
    return (
      <div style={{ height: 480 }}>
        <IGRPWorkQueue
          label="Pedidos"
          items={items}
          getId={(t) => t.id}
          renderItem={(t) => (
            <span>
              <strong>{t.title}</strong>
              <br />
              {t.ref}
            </span>
          )}
          getAssignee={(t) => t.holder}
          onClaim={(id) =>
            new Promise((r) =>
              setTimeout(() => {
                setItems((all) => all.map((t) => (t.id === id ? { ...t, holder: { name: 'Eu', isMe: true } } : t)));
                r();
              }, 800),
            )
          }
          selectedId={selected}
          onSelect={setSelected}
          renderDetail={(t, { locked }) => (
            <div style={{ padding: 16 }}>
              <h2>{t.title}</h2>
              <p>{locked ? 'Só de leitura.' : 'Pode decidir este pedido.'}</p>
            </div>
          )}
        />
      </div>
    );
  },
};

export const CaseFile: Story = {
  render: () => (
    <IGRPCaseFile
      header={{ title: 'Pedido PA-2026-0142', subtitle: 'Acesso de Rui Tavares a Gestão de pessoal' }}
      sections={[
        {
          id: 'notas',
          label: 'Notas',
          count: 2,
          content: (
            <IGRPCaseFileNotes
              notes={[
                { id: '1', author: 'Marta Silva', at: '2026-11-10T10:42:00Z', text: 'Falta o despacho de nomeação.' },
                { id: '2', author: 'Rui Tavares', at: '2026-11-11T09:00:00Z', text: 'Despacho enviado por email.' },
              ]}
              onAddNote={() => new Promise((r) => setTimeout(r, 800))}
            />
          ),
        },
        {
          id: 'docs',
          label: 'Documentos',
          count: 2,
          content: (
            <IGRPCaseFileDocuments
              documents={[
                { id: 'd1', name: 'Despacho de nomeação.pdf', type: 'PDF', size: 184000, addedBy: 'Rui Tavares', addedAt: '2026-11-11T09:00:00Z', href: '#' },
                { id: 'd2', name: 'Identificação.png', type: 'PNG', size: 1250000, addedBy: 'Rui Tavares', addedAt: '2026-11-08T15:20:00Z', href: '#' },
              ]}
            />
          ),
        },
      ]}
      history={<p>Histórico do processo.</p>}
      historyHref="#auditoria"
    />
  ),
};

const receiptBase = {
  number: 'CMP-2026-000142',
  title: 'Comprovativo de atribuição de acesso',
  issuer: { name: 'Nome da entidade', unit: 'Serviço ou direção' },
  items: [
    { label: 'Titular', value: 'Ana Maria Lopes' },
    { label: 'Perfil atribuído', value: 'Gestor de RH' },
  ],
  verification: { code: '7KQ42MZP9TXA', url: 'https://entidade.cv/verificar/7KQ42MZP9TXA' },
  issuedAt: '2026-11-10T10:42:00Z',
  issuedBy: 'Centro de Aplicações',
};

export const Receipt: Story = { render: () => <IGRPReceipt {...receiptBase} /> };

export const ReceiptVerification: Story = {
  render: () => (
    <div style={{ maxWidth: 560 }}>
      <IGRPReceipt variant="verification" status="valid" issuer={receiptBase.issuer} title={receiptBase.title} issuedAt={receiptBase.issuedAt} />
    </div>
  ),
};

type Menu = { id: string; name: string };
export const SortableList: Story = {
  render: function Render() {
    const [items, setItems] = useState<Menu[]>([
      { id: 'inicio', name: 'Início' },
      { id: 'pedidos', name: 'Pedidos' },
      { id: 'relatorios', name: 'Relatórios' },
      { id: 'definicoes', name: 'Definições' },
    ]);
    return (
      <div style={{ maxWidth: 420 }}>
        <IGRPSortableList label="Menus de Gestão de pessoal" items={items} getId={(m) => m.id} getLabel={(m) => m.name} onReorder={setItems} />
      </div>
    );
  },
};

const tree: IGRPTreeViewItem[] = [
  {
    id: 'nosi',
    label: 'NOSi',
    count: 3,
    actions: [{ id: 'edit', label: 'Editar' }],
    children: [
      { id: 'rh', label: 'Recursos Humanos', count: 12, actions: [{ id: 'edit', label: 'Editar' }] },
      { id: 'fin', label: 'Finanças', count: 0, actions: [{ id: 'edit', label: 'Editar' }] },
      { id: 'at', label: 'Atendimento', count: 120, actions: [{ id: 'edit', label: 'Editar' }] },
    ],
  },
];

export const TreeView: Story = {
  render: function Render() {
    const [items, setItems] = useState(tree);
    return (
      <div style={{ maxWidth: 420 }}>
        <IGRPTreeView
          items={items}
          defaultExpandedIds={['nosi']}
          onReorder={(parentId, ids) =>
            setItems((all) =>
              all.map((n) =>
                n.id === parentId ? { ...n, children: ids.map((id) => n.children!.find((c) => c.id === id)!) } : n,
              ),
            )
          }
        />
      </div>
    );
  },
};
