// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('next/link', () => ({
  default: ({ href, ...props }: { href: string }) => <a href={href} {...props} />,
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {} }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useSelectedLayoutSegments: () => [],
}));

const { IGRPTemplateNotifications } = await import('../notifications.js');
const { IGRPTemplateModeSwitcher } = await import('../mode-switcher.js');
const { IGRPHeaderDataProvider, IGRPHeaderSettings } = await import('../header-parts.js');

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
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
});

function mount(ui: React.ReactNode) {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  act(() => root!.render(ui));
  return container;
}

// Record 46: the DS icon buttons are 44 px below 768 px. A `size-6` class on top of
// `size="icon"` overrode that, so the header controls stayed 24 px (or 16 px) on phones.
describe('header controls keep the DS touch target', () => {
  it.each([
    ['theme switcher', () => <IGRPTemplateModeSwitcher />, 'button'],
    [
      'notifications',
      () => <IGRPTemplateNotifications notifications={[]} open={false} onOpenChange={() => {}} />,
      'button',
    ],
    [
      'settings',
      () => (
        <IGRPHeaderDataProvider data={{ settingsUrl: '/settings' } as never}>
          <IGRPHeaderSettings />
        </IGRPHeaderDataProvider>
      ),
      'a',
    ],
  ])('%s', (_name, render, selector) => {
    const el = mount(render()).querySelector(selector);
    expect(el).not.toBeNull();
    expect(el!.className).toContain('max-md:size-11');
    expect(el!.className).not.toMatch(/(^|\s)size-6(\s|$)(?!.*max-md:size-11)/);
  });
});
