// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { IGRPMenuItemArgs } from '@igrp/framework-next-types';
import { SidebarProvider, TooltipProvider } from '@igrp/igrp-framework-react-design-system';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const { IGRPTemplateMenus } = await import('../menus.js');

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  window.matchMedia ??= (() => ({
    matches: false,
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
  container = undefined;
});

const menus = [
  {
    code: 'users',
    name: 'Utilizadores',
    status: 'ACTIVE',
    type: 'MENU_PAGE',
    pageSlug: 'users',
    position: 1,
  },
  {
    code: 'apps',
    name: 'Aplicações',
    status: 'ACTIVE',
    type: 'MENU_PAGE',
    pageSlug: 'apps',
    position: 2,
  },
] as unknown as IGRPMenuItemArgs[];

// Canvas «Horizon · Identidades v3», board «IGRPListPage»: «Utilizadores» shows a count pill.
describe('IGRPTemplateMenus counters', () => {
  it('shows a counter beside the item whose code has one, and none elsewhere', () => {
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    act(() =>
      root!.render(
        <TooltipProvider>
          <SidebarProvider>
            <IGRPTemplateMenus menus={menus} badges={{ users: 42 }} />
          </SidebarProvider>
        </TooltipProvider>,
      ),
    );
    const badges = container.querySelectorAll('[data-sidebar="menu-badge"]');
    expect(badges).toHaveLength(1);
    expect(badges[0]!.textContent).toBe('42');
    expect(badges[0]!.closest('li')!.textContent).toContain('Utilizadores');
  });
});
