// @vitest-environment jsdom
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {} }),
  useSelectedLayoutSegments: () => ['utilizadores'],
  usePathname: () => '/utilizadores',
}));

const { IGRPHeaderRoot, IGRPHeaderStart } = await import('../header-parts.js');
const { IGRPTemplateBreadcrumbs } = await import('../breadcrumbs.js');
const { ACTIVE_MENU_ITEM_CLASS, ACTIVE_MENU_BAR_CLASS, ACTIVE_SUB_ITEM_RAIL_CLASS } =
  await import('../menus/utils.js');
const { IGRPRootProvidersFull } = await import('../../providers/root-full.js');

// Canvas «Horizon · Identidades v3», boards «IGRPListPage» and «IGRPDashboardPage»: the top bar,
// the breadcrumb, the active nav item and the content area. Read from the server-rendered classes.
const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const classes = (el: Element | null) => (el?.getAttribute('class') ?? '').split(/\s+/);

describe('canvas Identidades v3 · app shell (area 2)', () => {
  it('top bar: 52px row, padding 0 20, card background, muted text', () => {
    const doc = parse(
      renderToString(
        <IGRPHeaderRoot>
          <IGRPHeaderStart>x</IGRPHeaderStart>
        </IGRPHeaderRoot>,
      ),
    );
    const header = classes(doc.querySelector('header'));
    expect(header).toEqual(expect.arrayContaining(['bg-card', 'px-5', 'text-muted-foreground']));
    expect(header).not.toEqual(expect.arrayContaining(['bg-background']));
    expect(header).not.toContain('py-2');
    expect(classes(doc.querySelector('header > div'))).toContain('h-13');
  });

  it('breadcrumb: «Início» as text, 14px, current page at 500', () => {
    const doc = parse(renderToString(<IGRPTemplateBreadcrumbs maxItems={10} />));
    const home = doc.querySelector('[data-slot="breadcrumb-link"]');
    expect(home?.textContent?.trim()).toBe('Início');
    expect(home?.querySelector('.sr-only')).toBeNull();
    expect(home?.querySelector('svg')).toBeNull();
    const page = doc.querySelector('[data-slot="breadcrumb-page"]');
    expect(classes(page)).toEqual(expect.arrayContaining(['text-sm', 'font-medium']));
  });

  it('active nav item: 600 and a full-height 3px bar', () => {
    expect(ACTIVE_MENU_ITEM_CLASS).toContain('data-[active=true]:font-semibold');
    expect(ACTIVE_MENU_ITEM_CLASS).not.toContain('font-medium');
    expect(ACTIVE_MENU_BAR_CLASS).toContain('data-[active=true]:before:inset-y-0');
    expect(ACTIVE_MENU_BAR_CLASS).toContain('data-[active=true]:before:w-[3px]');
    expect(ACTIVE_SUB_ITEM_RAIL_CLASS).toContain('before:w-[3px]');
  });

  it('content area: padding 20 24 24 and 16 between blocks', () => {
    const doc = parse(renderToString(<IGRPRootProvidersFull>page</IGRPRootProvidersFull>));
    expect(classes(doc.querySelector('main'))).toEqual(
      expect.arrayContaining(['px-4', 'md:px-6', 'pt-5', 'pb-6', 'flex', 'flex-col', 'gap-4']),
    );
    // Canvas «Forma, ícones e grelha»: the page tops out at 1280 px, centred.
    expect(classes(doc.querySelector('main'))).toEqual(
      expect.arrayContaining(['w-full', 'max-w-[1280px]', 'mx-auto']),
    );
  });
});
