// @vitest-environment jsdom
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const segments = vi.hoisted(() => ({ value: [] as string[] }));
vi.mock('next/navigation', () => ({
  useSelectedLayoutSegments: () => segments.value,
  usePathname: () => '/',
}));

const { IGRPTemplateBreadcrumbs } = await import('../breadcrumbs.js');

const labels = (path: string[]) => {
  segments.value = path;
  const html = renderToString(<IGRPTemplateBreadcrumbs maxItems={10} />);
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return [...doc.querySelectorAll('[data-slot="breadcrumb-link"], [data-slot="breadcrumb-page"]')]
    .map((node) => node.textContent?.trim())
    .slice(1);
};

describe('IGRPTemplateBreadcrumbs: códigos não são humanizados (B5)', () => {
  it.each([
    ['DEPT_FINANCAS'],
    ['ABC123'],
    ['3f2504e0-4f89-11d3-9a0c-0305e82c3301'],
    ['3F2504E0-4F89-11D3-9A0C-0305E82C3301'],
  ])('%s mostra-se como está', (code) => {
    expect(labels(['(igrp)', 'departamentos', code])).toEqual(['Departamentos', code]);
  });

  it('os segmentos normais continuam humanizados', () => {
    expect(labels(['user-settings', 'pedidos_novos', 'myPage'])).toEqual([
      'User Settings',
      'Pedidos Novos',
      'My Page',
    ]);
  });
});
