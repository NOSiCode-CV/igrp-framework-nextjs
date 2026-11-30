// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { IGRPSidebarDataArgs } from '@igrp/framework-next-types';

const nav = vi.hoisted(() => ({ push: vi.fn(), pathname: '/utilizadores/42' }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: nav.push, refresh: () => {} }),
  useSelectedLayoutSegments: () => [],
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(),
}));

const { SidebarProvider, TooltipProvider } =
  await import('@igrp/igrp-framework-react-design-system');
const { IGRPTemplateSidebar, IGRPSidebarDataProvider, IGRPSidebarEntitySwitcher } =
  await import('../sidebar.js');
const { igrpBuildEntityHref } = await import('../../lib/utils.js');

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView ??= function scrollIntoView() {};
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});

let root: Root | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  nav.push.mockReset();
});

function mount(ui: React.ReactNode) {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root!.render(ui));
  return container;
}

const data = { menuItems: [], showAppSwitcher: false } as unknown as IGRPSidebarDataArgs;
const NOSI = { id: 'nosi', name: 'NOSi', shortName: 'NO' };
const DNE = { id: 'dne', name: 'Direção Nacional de Educação', shortName: 'DN' };

const sidebar = (props: Partial<React.ComponentProps<typeof IGRPTemplateSidebar>> = {}) =>
  renderToString(
    <TooltipProvider>
      <SidebarProvider>
        <IGRPTemplateSidebar data={data} {...props} />
      </SidebarProvider>
    </TooltipProvider>,
  );

describe('sidebar entity switcher', () => {
  it('renders nothing new without entities', () => {
    const html = sidebar();
    expect(sidebar({ entities: [] })).toBe(html);
    expect(html).not.toContain('Entidade');
  });

  it('renders the switcher at the top of the sidebar with entities', () => {
    const html = sidebar({ entities: [NOSI, DNE], currentEntityId: 'nosi' });
    expect(html).toContain('NOSi');
    // The name is the visible text plus a hidden «Trocar de entidade» (WCAG 2.5.3).
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain('Trocar de entidade');
  });

  it('shows only the name, without a button, for one entity', () => {
    const html = sidebar({ entities: [NOSI], currentEntityId: 'nosi' });
    expect(html).toContain('NOSi');
    expect(html).not.toContain('Trocar de entidade');
  });

  it('passes the collapsed sidebar state through', () => {
    const html = renderToString(
      <SidebarProvider defaultOpen={false}>
        <IGRPSidebarDataProvider entities={[NOSI]} currentEntityId="nosi">
          <IGRPSidebarEntitySwitcher />
        </IGRPSidebarDataProvider>
      </SidebarProvider>,
    );
    // The DS hides the caption and visually hides the name when collapsed.
    expect(html).not.toContain('Entidade');
    expect(html).toContain('sr-only');
  });

  /** Opens the menu and picks the entity named `name`. */
  async function choose(el: HTMLElement, name: string) {
    const trigger = el.querySelector('button[aria-haspopup="menu"]') as HTMLElement;
    await act(async () => {
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    const item = [...document.querySelectorAll('[role="menuitem"]')].find((node) =>
      node.textContent?.includes(name),
    ) as HTMLElement;
    await act(async () => item.click());
  }

  const switcher = (props: React.ComponentProps<typeof IGRPSidebarDataProvider>) =>
    mount(
      <SidebarProvider>
        <IGRPSidebarDataProvider {...props}>
          <IGRPSidebarEntitySwitcher />
        </IGRPSidebarDataProvider>
      </SidebarProvider>,
    );

  it('navigates to the URL built by entityHref with the current pathname', async () => {
    const onEntityChange = vi.fn();
    const el = switcher({
      entities: [NOSI, DNE],
      currentEntityId: 'nosi',
      onEntityChange,
      entityHref: (id, path) => `/${id}${path}`,
      children: null,
    });
    await choose(el, 'Direção Nacional');
    expect(onEntityChange).toHaveBeenCalledWith('dne');
    expect(nav.push).toHaveBeenCalledWith('/dne/utilizadores/42');
  });

  it('navigates to the URL built from entityHrefTemplate', async () => {
    const el = switcher({
      entities: [NOSI, DNE],
      currentEntityId: 'nosi',
      entityHrefTemplate: '/entidade?id={entity}&next={path}',
      children: null,
    });
    await choose(el, 'Direção Nacional');
    expect(nav.push).toHaveBeenCalledWith('/entidade?id=dne&next=%2Futilizadores%2F42');
  });

  it('does not navigate when the current entity is chosen again', async () => {
    const el = switcher({
      entities: [NOSI, DNE],
      currentEntityId: 'nosi',
      entityHrefTemplate: '/{entity}{path}',
      children: null,
    });
    await choose(el, 'NOSi');
    expect(nav.push).not.toHaveBeenCalled();
  });
});

describe('igrpBuildEntityHref', () => {
  it('replaces {entity} and {path}', () => {
    expect(igrpBuildEntityHref('/{entity}{path}', 'dne', '/a/b')).toBe('/dne/a/b');
  });

  it('encodes the entity id', () => {
    expect(igrpBuildEntityHref('/e/{entity}', 'a b/c', '/')).toBe('/e/a%20b%2Fc');
  });

  it('leaves `$` patterns in the values alone', () => {
    expect(igrpBuildEntityHref('/{entity}{path}', '$&', "/x$'")).toBe("/%24%26/x$'");
  });

  // In a query string a raw path breaks the URL at «&» or «#»; in the path part it stays readable.
  it('encodes {path} when it sits in the query string', () => {
    expect(igrpBuildEntityHref('/entidade?id={entity}&next={path}', 'dne', '/a&b#c')).toBe(
      '/entidade?id=dne&next=%2Fa%26b%23c',
    );
    expect(igrpBuildEntityHref('/{entity}{path}', 'dne', '/a/b c')).toBe('/dne/a/b c');
  });

  it('keeps unknown placeholders and a template without placeholders', () => {
    expect(igrpBuildEntityHref('/{other}', 'dne', '/a')).toBe('/{other}');
    expect(igrpBuildEntityHref('/inicio', 'dne', '/a')).toBe('/inicio');
  });
});
